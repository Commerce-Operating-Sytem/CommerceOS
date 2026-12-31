// =========================================
// CONFIG
// =========================================

const TABLE = "products";

const PRODUCT_UPLOAD_URL =
"https://eynhjfvcjjkhvtvanjjs.supabase.co/functions/v1/upload-product-images";

const PRODUCT_DELETE_URL =
"https://eynhjfvcjjkhvtvanjjs.supabase.co/functions/v1/delete-product-images";

// =========================================
// ELEMENTS
// =========================================

let form;
let tableBody;
let searchInput;
let categoryFilter;
let addBtn;
let emptyBtn;
let closeBtn;
let cancelBtn;
let refreshBtn;
let totalProducts;
let inStockProducts;
let outStockProducts;
let modalTitle;
let emptyState;
let imageInput;
let imageTrigger;
let cameraBtn;
let cameraInput;
let productActive;
let productStateText;
let statusFilter;

// =========================================
// DATA
// =========================================

let products = [];

let categories = [];

let editingProduct = null;

let selectedImages = [];

let existingImagePaths = [];

let existingImageUrls = [];

let deletedImagePaths = [];

// =========================================
// INITIALIZE ELEMENTS
// =========================================

function initializeElements() {

    form =
        document.getElementById("productForm");

    tableBody =
        document.getElementById("productsGrid");

    searchInput =
        document.getElementById("searchProduct");

    categoryFilter =
        document.getElementById("categoryFilter");

    addBtn =
        document.getElementById("addProductBtn");

    emptyBtn =
        document.getElementById("emptyAddBtn");

    closeBtn =
        document.getElementById("closeModal");

    cancelBtn =
        document.getElementById("cancelModal");

refreshBtn =
    document.getElementById("refreshProducts");

emptyState =
    document.getElementById("emptyState");

statusFilter =
    document.getElementById("statusFilter");

    imageInput =
        document.getElementById("productImages");

imageTrigger =
    document.getElementById("productImageTrigger");

cameraBtn =
    document.getElementById("productCameraBtn");

cameraInput =
    document.getElementById("productCameraInput");

    modalTitle =
        document.getElementById("modalTitle");

    totalProducts =
        document.getElementById("totalProducts");

    inStockProducts =
        document.getElementById("inStockProducts");

    outStockProducts =
        document.getElementById("outStockProducts");

}

productActive =
    document.getElementById("productActive");

productStateText =
    document.getElementById("productStateText");

// =========================================
// EVENTS
// =========================================

function bindEvents() {

    addBtn?.addEventListener(
        "click",
        openModal
    );

    emptyBtn?.addEventListener(
        "click",
        openModal
    );

    closeBtn?.addEventListener(
        "click",
        closeModal
    );

    cancelBtn?.addEventListener(
        "click",
        closeModal
    );

refreshBtn?.addEventListener(
    "click",
    loadProducts
);

    form?.addEventListener(
        "submit",
        saveProduct
    );

    searchInput?.addEventListener(
        "input",
        filterProducts
    );

    categoryFilter?.addEventListener(
        "change",
        filterProducts
    );

document
    .getElementById("statusFilter")
    ?.addEventListener(
        "change",
        filterProducts
    );

productActive?.addEventListener(
    "change",
    () => {

        productStateText.textContent =
            productActive.checked
                ? "Published"
                : "Draft";

        document.getElementById(
            "saveProductBtn"
        ).textContent =
            productActive.checked
                ? "Publish Product"
                : "Save Draft";

    }
);

imageInput?.addEventListener(

    "change",

    () => {

        [...imageInput.files].forEach(file => {

            file.previewUrl =
                URL.createObjectURL(file);

            selectedImages.push(file);

        });

        imageInput.value = "";

        renderProductGallery();

    }

);

cameraInput?.addEventListener(

    "change",

    () => {

        [...cameraInput.files].forEach(file => {

            file.previewUrl =
                URL.createObjectURL(file);

            selectedImages.push(file);

        });

        cameraInput.value = "";

        renderProductGallery();

    }

);

imageTrigger?.addEventListener(

    "click",

    () => imageInput.click()

);

cameraBtn?.addEventListener(

    "click",

    () => cameraInput.click()

);

}

// =========================================
// UPLOAD PRODUCT IMAGES
// =========================================

async function uploadProductImages({

    endpoint,

    files,

    oldPaths = []

}) {

    if (!files || !files.length) {

        return {

            urls: [],

            paths: []

        };

    }

    const {

        data: {

            session

        }

    } = await supabaseClient.auth.getSession();

    if (!session) {

        throw new Error(
            "You are not authenticated."
        );

    }

    const formData = new FormData();

    [...files].forEach(file => {

        formData.append(

            "files",

            file

        );

    });

    formData.append(

        "old_paths",

        JSON.stringify(oldPaths)

    );

    const response = await fetch(

        endpoint,

        {

            method: "POST",

            headers: {

                Authorization:
                    `Bearer ${session.access_token}`

            },

            body: formData

        }

    );

    const result =
        await response.json();

    if (!response.ok) {

        throw new Error(

            result.error ||

            "Unable to upload product images."

        );

    }

    return {

        urls:

            result.urls || [],

        paths:

            result.paths || []

    };

}

// =========================================
// MODAL
// =========================================

function openModal() {

    editingProduct = null;

    form.reset();

    imageInput.value = "";

    cameraInput.value = "";

    selectedImages = [];
    existingImageUrls = [];
    existingImagePaths = [];
    deletedImagePaths = [];

    document.getElementById(
        "productId"
    ).value = "";

    productActive.checked = false;

    productStateText.textContent =
        "Draft";

    document.getElementById(
        "saveProductBtn"
    ).textContent =
        "Save Draft";

    modalTitle.textContent =
        "Add Product";

    renderProductGallery();

    refreshIcons();

    openModalById("productModal");

}

function closeModal() {

    editingProduct = null;

    form.reset();

    document.getElementById("productId").value = "";

    // Clear file inputs
    imageInput.value = "";

    cameraInput.value = "";

    // Release preview URLs
    selectedImages.forEach(file => {

        if (file.previewUrl) {

            URL.revokeObjectURL(file.previewUrl);

        }

    });

    // Clear arrays
    selectedImages = [];

    existingImageUrls = [];

    existingImagePaths = [];

    deletedImagePaths = [];

    productActive.checked = false;

    productStateText.textContent = "Draft";

    document.getElementById(
        "saveProductBtn"
    ).textContent = "Save Draft";

    renderProductGallery();

    closeModalById("productModal");

}

// =========================================
// PRODUCT IMAGE PREVIEW
// =========================================

function renderProductGallery() {

    const gallery =
        document.getElementById("productPreviewGallery");

    const placeholder =
        document.getElementById("placeholder-product");

    gallery.innerHTML = "";

    const hasImages =

        existingImageUrls.length ||

        selectedImages.length;

    if (!hasImages) {

        placeholder.classList.remove("hidden");

        return;

    }

    placeholder.classList.add("hidden");

    // Existing Images

    existingImageUrls.forEach((image, index) => {

        gallery.insertAdjacentHTML(

            "beforeend",

            `
<div class="preview-item">

    <img
        src="${image}">

    <button
        type="button"
        class="preview-remove"
        onclick="removeExistingImage(${index})">

        ✕

    </button>

</div>
`

        );

    });

    // Newly Added Images

    selectedImages.forEach((file, index) => {

        gallery.insertAdjacentHTML(

            "beforeend",

            `
<div class="preview-item">

    <img
        src="${file.previewUrl}">

    <button
        type="button"
        class="preview-remove"
        onclick="removeSelectedImage(${index})">

        ✕

    </button>

</div>
`

        );

    });

}

window.removeExistingImage = function(index) {

    deletedImagePaths.push(

        existingImagePaths[index]

    );

    existingImageUrls.splice(index, 1);

    existingImagePaths.splice(index, 1);

    renderProductGallery();

};

window.removeSelectedImage = function(index) {

    selectedImages.splice(index, 1);

    renderProductGallery();

};

// =========================================
// PRODUCTS IMAGE MODAL
// =========================================
function openProductImage(image) {

    document.getElementById(
        "productImagePreview"
    ).src = image;

    openModalById(
        "productImageModal"
    );

}

function closeProductImage() {

    closeModalById(
        "productImageModal"
    );

}

// =========================================
// FILTER PRODUCTS
// =========================================

function filterProducts() {

    const keyword =
        searchInput.value
            .trim()
            .toLowerCase();

    const categoryId =
        categoryFilter.value;

    const status =
        statusFilter.value;

    const filtered = products.filter(product => {

        const matchesSearch =

            product.name
                .toLowerCase()
                .includes(keyword)

            ||

            (product.description || "")
                .toLowerCase()
                .includes(keyword);

        const matchesCategory =

            !categoryId ||

            product.category_id === categoryId;

        const matchesStatus =

            !status ||

            (status === "active" &&
                product.is_active)

            ||

            (status === "draft" &&
                !product.is_active);

        return (

            matchesSearch &&
            matchesCategory &&
            matchesStatus

        );

    });

    renderProducts(filtered);

}

// =========================================
// CATEGORY DROPDOWN
// =========================================

function populateCategoryDropdown() {

    categoryFilter.innerHTML =

        `

<option value="">

    All Categories

</option>

`;

    const formDropdown =
        document.getElementById(
            "productCategory"
        );

    formDropdown.innerHTML =

        `

<option value="">

    Select Category

</option>

`;

    categories.forEach(category => {

        categoryFilter.insertAdjacentHTML(

            "beforeend",

            `

<option value="${category.id}">

    ${category.name}

</option>

`

        );

        formDropdown.insertAdjacentHTML(

            "beforeend",

            `

<option value="${category.id}">

    ${category.name}

</option>

`

        );

    });

}

// =========================================
// RENDER PRODUCTS
// =========================================
function renderProducts(productsToRender = []) {

    tableBody.innerHTML = "";

    if (!productsToRender.length) {

        emptyState.style.display = "flex";
        tableBody.style.display = "none";

        refreshIcons();

        return;

    }

    emptyState.style.display = "none";
    tableBody.style.display = "grid";

    productsToRender.forEach(product => {

        const category =

            categories.find(
                c => c.id === product.category_id
            )?.name ||

            "Uncategorized";

        const pricing =
            getDiscountedPrice(product);

        const hasDiscount =
            pricing.final !== pricing.original;

        const card = document.createElement("div");

        card.className = "product-card";

        card.innerHTML = `

            <!-- ================= GALLERY ================= -->

            <div class="product-gallery">

                ${
                    product.image_url?.length

                        ? product.image_url.map(image => `

                            <img
                                src="${image}"
                                alt="${product.name}"
                                onclick="openProductImage('${image}')">

                        `).join("")

                        : `

                            <img
                                src="https://placehold.co/600x600?text=No+Image"
                                alt="No Image">

                        `
                }

            </div>

            <!-- ================= BODY ================= -->

            <div class="product-body">

                <div class="product-category">

                    ${category}

                </div>

                <h3 class="product-title">

                    ${product.name}

                </h3>

                <p class="product-description">

                    ${product.description || "No description available."}

                </p>

                <div class="product-price-group">

                    <div class="product-price-row">

                        <span class="product-price">

                            ₦${pricing.final.toLocaleString()}

                        </span>

                        ${
                            pricing.badge

                                ? `

                                    <span class="discount-badge">

                                        ${pricing.badge}

                                    </span>

                                `

                                : ""
                        }

                    </div>

                    ${
                        hasDiscount

                            ? `

                                <div class="original-price">

                                    ₦${pricing.original.toLocaleString()}

                                </div>

                            `

                            : ""
                    }

                </div>

                <div class="product-meta">

                    <span class="stock">

                        Available: ${Number(product.quantity)}

                    </span>

                    <div class="status-group">

                        ${
                            product.is_active

                                ? `

                                    <span class="status published">

                                        Published

                                    </span>

                                `

                                : `

                                    <span class="status draft">

                                        Draft

                                    </span>

                                `
                        }

                        ${
                            product.is_active &&
                            Number(product.quantity) === 0

                                ? `

                                    <span class="status out-stock">

                                        Out of Stock

                                    </span>

                                `

                                : ""
                        }

                        ${
                            product.is_active &&
                            hasDiscount

                                ? `

                                    <span class="status discount">

                                        Discount Applied

                                    </span>

                                `

                                : ""
                        }

                    </div>

                </div>

                <div class="product-actions">

                    <button
                        class="icon-btn"
                        onclick="editProduct('${product.id}')">

                        <i data-lucide="pencil"></i>

                        Edit

                    </button>

                    <button
                        class="icon-btn"
                        onclick="deleteProduct('${product.id}')">

                        <i data-lucide="trash-2"></i>

                        Delete

                    </button>

                </div>

            </div>

        `;

        tableBody.appendChild(card);

    });

    refreshIcons();

}

// =========================================
// UPDATE DASHBOARD STATS
// =========================================

function updateStats() {

    totalProducts.textContent =
        products.length;

    inStockProducts.textContent =

        products
            .filter(product =>
                product.is_active &&
                Number(product.quantity) > 0
            )
            .reduce(
                (total, product) =>
                    total + Number(product.quantity),
                0
            );

    outStockProducts.textContent =

        products.filter(product =>
            product.is_active &&
            Number(product.quantity) <= 0
        ).length;

}

// =========================================
// LOAD PRODUCTS
// =========================================

async function loadProducts() {

    try {

        showSpinner("Loading products...");

        const { data, error } = await supabaseClient

            .from("products")

            .select(`

                *,

                discount_products (

                    discount:discounts (

                        id,

                        name,

                        value_type,

                        discount_value,

                        is_active,

                        start_date,

                        end_date

                    )

                )

            `)

            .order(

                "created_at",

                {

                    ascending: false

                }

            );

        if (error) throw error;

        products = data || [];

        renderProducts(products);

        updateStats();

        refreshIcons();

    }

    catch (err) {

        console.error(err);

        showError(

            err.message ||

            "Unable to load products."

        );

    }

    finally {

        hideSpinner();

    }

}

// =========================================
// LOAD CATEGORIES
// =========================================

async function loadCategories() {

    try {

        categories = await Crud.getAll(

            "categories",

            {

                order: [

                    {

                        column: "name",

                        ascending: true

                    }

                ]

            }

        );

        categories = categories.filter(

            category => category.is_active

        );

        populateCategoryDropdown();

    }

    catch (err) {

        console.error(err);

        showError(

            err.message ||

            "Unable to load categories."

        );

    }

}

// =========================================
// ACTIVE DISCOUNT
// =========================================

function getActiveDiscount(product) {

    // Never apply discounts to unpublished products
    if (!product.is_active) {

        return null;

    }

    if (!product.discount_products?.length) {

        return null;

    }

    const now = new Date();

    // Find the first valid discount
    const mapping = product.discount_products.find(item => {

        const discount = item.discount;

        if (!discount) return false;

        if (!discount.is_active) return false;

        if (
            discount.start_date &&
            new Date(discount.start_date) > now
        ) {

            return false;

        }

        if (
            discount.end_date &&
            new Date(discount.end_date) < now
        ) {

            return false;

        }

        return true;

    });

    return mapping?.discount || null;

}

// =========================================
// DISCOUNTED PRICE
// =========================================

function getDiscountedPrice(product) {

    const discount =

        getActiveDiscount(product);

    if (!discount) {

        return {

            original: Number(product.price),

            final: Number(product.price),

            badge: ""

        };

    }

    let original =

        Number(product.price);

    let final = original;

    let badge = "";

    switch (discount.value_type) {

        case "percentage":

            final =

                original -

                (original * Number(discount.discount_value) / 100);

            badge =

                `${discount.discount_value}% OFF`;

            break;

        case "fixed":

            final =

                Math.max(

                    0,

                    original -

                    Number(discount.discount_value)

                );

            badge =

                `₦${Number(

                    discount.discount_value

                ).toLocaleString()} OFF`;

            break;

        case "free_shipping":

            badge =

                "Free Shipping";

            break;

    }

    return {

        original,

        final,

        badge

    };

}

// =========================================
// SAVE PRODUCT
// =========================================

async function saveProduct(e) {

    e.preventDefault();

    const saveBtn =
        document.getElementById("saveProductBtn");

    showLoading(saveBtn, "Saving...");
    showSpinner("Saving product...");

    try {

        const id =
            document.getElementById("productId").value;

        let imageUrls = [...existingImageUrls];

        let imagePaths = [...existingImagePaths];

        // =====================================
        // Upload newly selected images
        // =====================================

        if (selectedImages.length) {

            const uploaded =
                await uploadProductImages({

                    endpoint:
                        PRODUCT_UPLOAD_URL,

                    files:
                        selectedImages,

                    oldPaths: []

                });

            imageUrls.push(...uploaded.urls);

            imagePaths.push(...uploaded.paths);

        }

        // =====================================
        // Build payload
        // =====================================

        const payload = {

            category_id:
                document
                    .getElementById("productCategory")
                    .value || null,

            name:
                document
                    .getElementById("productName")
                    .value
                    .trim(),

            description:
                document
                    .getElementById("productDescription")
                    .value
                    .trim(),

            price:
                Number(
                    document
                        .getElementById("productPrice")
                        .value
                ),

            quantity:
                Number(
                    document
                        .getElementById("productStock")
                        .value
                ),

            image_url:
                imageUrls,

            image_path:
                imagePaths,

            is_active:
                productActive.checked

        };

        // =====================================
        // Create / Update
        // =====================================

        if (id) {

            await Crud.update(

                TABLE,

                id,

                payload

            );

            // =====================================
            // Delete removed images
            // =====================================

            if (deletedImagePaths.length) {

                const {

                    data: {

                        session

                    }

                } = await supabaseClient.auth.getSession();

                const response = await fetch(

                    PRODUCT_DELETE_URL,

                    {

                        method: "POST",

                        headers: {

                            Authorization:

                                `Bearer ${session.access_token}`,

                            "Content-Type":

                                "application/json"

                        },

                        body: JSON.stringify({

                            imagePaths:

                                deletedImagePaths

                        })

                    }

                );

                const result =
                    await response.json();

                if (!response.ok) {

                    console.warn(

                        "Unable to delete removed images:",

                        result.error

                    );

                }

                deletedImagePaths = [];

            }

            showSuccess(

                "Product updated successfully."

            );

        }

        else {

            await Crud.create(

                TABLE,

                payload

            );

            showSuccess(

                "Product created successfully."

            );

        }

        closeModal();

        await loadProducts();

    }

    catch (err) {

        console.error(err);

        showError(

            err.message ||

            "Unable to save product."

        );

    }

    finally {

        hideLoading(saveBtn);

        hideSpinner();

    }

}

// =========================================
// EDIT PRODUCT
// =========================================

window.editProduct = function(id) {

    const product = products.find(

        p => p.id === id

    );

    if (!product) return;

    editingProduct = product;

    modalTitle.textContent =
        "Edit Product";

    document.getElementById(
        "productId"
    ).value = product.id;

    document.getElementById(
        "productName"
    ).value = product.name || "";

    document.getElementById(
        "productCategory"
    ).value = product.category_id || "";

    document.getElementById(
        "productDescription"
    ).value = product.description || "";

    document.getElementById(
        "productPrice"
    ).value = product.price ?? "";

    document.getElementById(
        "productStock"
    ).value = product.quantity ?? 0;

    productActive.checked =
        product.is_active;

    productStateText.textContent =

        product.is_active

            ? "Published"

            : "Draft";

    document.getElementById(
        "saveProductBtn"
    ).textContent =

        product.is_active

            ? "Update Product"

            : "Update Draft";

    // Existing Images

    existingImageUrls = [

        ...(product.image_url || [])

    ];

    existingImagePaths = [

        ...(product.image_path || [])

    ];

    // New Images

    selectedImages = [];

    deletedImagePaths = [];

    imageInput.value = "";

    renderProductGallery();

    openModalById(
        "productModal"
    );

};

// =========================================
// DELETE PRODUCT
// =========================================

window.deleteProduct = async function (id) {

    const product =
        products.find(p => p.id === id);

    if (!product) return;

    if (!confirm(`Delete "${product.name}" permanently?`))
        return;

    try {

        showSpinner("Deleting product...");

        await Promise.all([

            delay(3000),

            (async () => {

                // ---------------------------------
                // Delete images from Storage
                // ---------------------------------

                if (product.image_path?.length) {

                    const {

                        data: {

                            session

                        }

                    } = await supabaseClient.auth.getSession();

                    const response = await fetch(

                        PRODUCT_DELETE_URL,

                        {

                            method: "POST",

                            headers: {

                                Authorization:

                                    `Bearer ${session.access_token}`,

                                "Content-Type":

                                    "application/json"

                            },

                            body: JSON.stringify({

                                imagePaths:

                                    product.image_path

                            })

                        }

                    );

                    const result =
                        await response.json();

                    if (!response.ok) {

                        console.warn(

                            "Image deletion failed:",

                            result.error

                        );

                        // Continue deleting the product
                        // even if storage deletion fails.

                    }

                }

                // ---------------------------------
                // Delete database record
                // ---------------------------------

                await Crud.remove(

                    "delete_product_forever",

                    {

                        p_product_id: id

                    }

                );

            })()

        ]);

        showSuccess(
            "Product deleted successfully."
        );

        await loadProducts();

    }

    catch (err) {

        console.error(err);

        showError(

            err.message ||

            "Unable to delete product."

        );

    }

    finally {

        hideSpinner();

    }

};

// =========================================
// INITIALIZE
// =========================================

document.addEventListener(

    "DOMContentLoaded",

    async () => {

        try {

            await loadLayout();

            initializeElements();

            bindEvents();

enableOutsideClickClose({

    modalId: "productModal",

    onClose: closeModal

});

enableOutsideClickClose({

    modalId: "productImageModal",

    onClose: closeProductImage

});

            await loadCategories();

            await loadProducts();

            refreshIcons();

        }

        catch (err) {

            console.error(err);

            showError(

                err.message ||

                "Unable to initialize Products page."

            );

        }

    }

);