
// =========================================
// CONFIG
// =========================================

const EDGE_UPLOAD_URL =
"https://eynhjfvcjjkhvtvanjjs.supabase.co/functions/v1/upload-category-image";

// =========================================
// ELEMENTS
// =========================================

let modal;
let addBtn;
let emptyBtn;
let closeBtn;
let cancelBtn;
let form;
let imageInput;
let searchInput;
let tableBody;
let emptyState;
let modalTitle;
let totalCategories;
let activeCategories;
let inactiveCategories;

function initializeElements() {

    modal = document.getElementById("categoryModal");

    addBtn = document.getElementById("addCategoryBtn");

    emptyBtn = document.getElementById("emptyAddBtn");

    closeBtn = document.getElementById("closeModal");

    cancelBtn = document.getElementById("cancelModal");

    form = document.getElementById("categoryForm");

    imageInput = document.getElementById("categoryImage");

    searchInput = document.getElementById("searchCategory");

    tableBody = document.getElementById("categoriesTable");

    emptyState = document.getElementById("emptyState");

    modalTitle = document.getElementById("modalTitle");

    totalCategories = document.getElementById("totalCategories");

    activeCategories = document.getElementById("activeCategories");

    inactiveCategories = document.getElementById("inactiveCategories");

}

function bindEvents() {

    addBtn?.addEventListener("click", openModal);

    emptyBtn?.addEventListener("click", openModal);

    closeBtn?.addEventListener("click", closeModal);

    cancelBtn?.addEventListener("click", closeModal);

    searchInput?.addEventListener("input", searchCategories);

    form?.addEventListener("submit", saveCategory);

}

// =========================================
// DATA
// =========================================

let categories = [];

let editingCategory = null;

// =========================================
// MODAL
// =========================================

function openModal() {

    editingCategory = null;

    form.reset();

    document.getElementById("categoryId").value = "";

    resetImagePreview({
        previewId: "preview-category",
        placeholderId: "placeholder-category",
        inputId: "categoryImage",
        cameraInputId: "categoryCameraInput"
    });

    modalTitle.textContent = "Add Category";

    openModalById("categoryModal");

}

function closeModal() {

    editingCategory = null;

    form.reset();

    document.getElementById("categoryId").value = "";

    resetImagePreview({
        previewId: "preview-category",
        placeholderId: "placeholder-category",
        inputId: "categoryImage",
        cameraInputId: "categoryCameraInput"
    });

    closeModalById("categoryModal");

}

// =========================================
// AUTH TOKEN
// =========================================

async function getAccessToken() {

    const {

        data,

        error

    } = await supabaseClient.auth.getSession();

    if (error) throw error;

    return data.session.access_token;

}

// =========================================
// CATEGORY IMAGE UPLOAD
// =========================================

async function uploadCategoryImage(file, oldPath = "") {

    const token = await getAccessToken();

    const formData = new FormData();

    formData.append("file", file);

    if (oldPath) {

        formData.append("old_path", oldPath);

    }

    const response = await fetch(EDGE_UPLOAD_URL, {

        method: "POST",

        headers: {

            Authorization: `Bearer ${token}`

        },

        body: formData

    });

    const result = await response.json();

    if (!response.ok) {

        throw new Error(

            result.error ||

            "Image upload failed."

        );

    }

    return result;

}

// =========================================
// LOAD CATEGORIES
// =========================================

async function loadCategories() {

    try {

showSpinner("Loading categories...");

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

        renderCategories(categories);

        updateStats();

    }

    catch (err) {

        console.error(err);

        showError(err.message);

    }

finally {

        hideSpinner();

    }

}

// =========================================
// RENDER TABLE
// =========================================

function renderCategories(list) {

    if (!tableBody) return;

    tableBody.innerHTML = "";

    if (!list.length) {

    emptyState.style.display = "flex";

    refreshIcons();
    
    return;

}

    emptyState.style.display = "none";

    list.forEach(category => {

        tableBody.insertAdjacentHTML(

            "beforeend",

            `

<tr>

<td>

<img

class="category-image"

src="${category.image_url || "https://placehold.co/60"}"

alt="${category.name}"

>

</td>

<td>

<strong>

${category.name}

</strong>

</td>

<td>

${category.description || "-"}

</td>

<td>

${category.product_count ?? 0}

</td>

<td>

<span class="status ${category.is_active ? "active" : "inactive"}">

${category.is_active ? "Active" : "Inactive"}

</span>

</td>

<td>

${new Date(category.created_at)

.toLocaleDateString()}

</td>

<td>

<div class="actions">

<button

class="icon-btn"

title="Edit"

onclick="editCategory('${category.id}')"

>

<i data-lucide="pencil"></i>

</button>

<button

class="icon-btn danger"

title="Delete"

onclick="deleteCategory('${category.id}')"

>

<i data-lucide="trash-2"></i>

</button>

</div>

</td>

</tr>

`

        );

    });

    refreshIcons();

}

// =========================================
// UPDATE DASHBOARD STATS
// =========================================

function updateStats() {

    if (totalCategories)

        totalCategories.textContent =

        categories.length;

    if (activeCategories)

        activeCategories.textContent =

        categories.filter(

            x => x.is_active

        ).length;

    if (inactiveCategories)

        inactiveCategories.textContent =

        categories.filter(

            x => !x.is_active

        ).length;

}

// =========================================
// SEARCH
// =========================================

function searchCategories() {

    const keyword =
        searchInput.value
        .trim()
        .toLowerCase();

    if (!keyword) {

        renderCategories(categories);

        return;

    }

    const filtered =
        categories.filter(category =>

            category.name
            .toLowerCase()
            .includes(keyword)

            ||

            (category.description || "")
            .toLowerCase()
            .includes(keyword)

        );

    renderCategories(filtered);

}

// =========================================
// SAVE CATEGORY
// =========================================

async function saveCategory(e) {

    e.preventDefault();

    const saveBtn =
        form.querySelector("#saveCategoryBtn");

    showLoading(saveBtn, "Saving...");
    showSpinner("Saving category...");

    try {

        const id =
            document
            .getElementById("categoryId")
            .value;

        const file =
            imageInput.files[0];

        let image_url =
            editingCategory?.image_url || null;

        let image_path =
            editingCategory?.image_path || null;

        // ==============================
        // Upload Image
        // ==============================

        if (file) {

            const uploaded =
                await uploadCategoryImage(

                    file,

                    editingCategory?.image_path || ""

                );

            image_url =
                uploaded.url;

            image_path =
                uploaded.path;

        }

        // ==============================
        // Payload
        // ==============================

        const payload = {

            name:

                document
                .getElementById("categoryName")
                .value
                .trim(),

            description:

                document
                .getElementById("categoryDescription")
                .value
                .trim(),

            image_url,

            image_path,

            is_active:

                document
                .getElementById("categoryStatus")
                .value === "true"

        };

        let response;

        // ==============================
        // Update
        // ==============================

        if (id) {

    await Crud.update(

        "categories",

        id,

        payload

    );

}

else {

    await Crud.create(

        "categories",

        payload

    );

}

        showSuccess(

            id

                ? "Category updated successfully."

                : "Category created successfully."

        );

        closeModal();

        await loadCategories();

    }

    catch (err) {

        console.error(err);

        showError(

            err.message ||

            "Unable to save category."

        );

    }

    finally {
    hideLoading(saveBtn);
    hideSpinner();
}

}

// =========================================
// EDIT
// =========================================

window.editCategory = function (id) {

    const category =

    categories.find(c => c.id === id);

    if (!category) return;

    editingCategory = category;

    modalTitle.textContent = "Edit Category";

    document.getElementById("categoryId").value =
    category.id;

    document.getElementById("categoryName").value =
    category.name;

    document.getElementById("categoryDescription").value =
    category.description || "";

    document.getElementById("categoryStatus").value =
    category.is_active ? "true" : "false";

    setImagePreview({

    previewId: "preview-category",

    placeholderId: "placeholder-category",

    imageUrl: category.image_url

});

    openModalById("categoryModal");

};

// =========================================
// DELETE CATEGORY
// =========================================

window.deleteCategory = async function (id) {

    const category = categories.find(c => c.id === id);

    if (!category) return;

    if (!confirm(`Delete "${category.name}" permanently?`))
        return;

    try {

        showSpinner("Deleting category...");

        await Promise.all([

            delay(3000),

            (async () => {

                // ---------------------------------
                // Delete image from Storage
                // ---------------------------------

                if (category.image_path) {

                    const {
                        data: { session }
                    } = await supabaseClient.auth.getSession();

                    const response = await fetch(
                        "https://eynhjfvcjjkhvtvanjjs.supabase.co/functions/v1/delete-category-image",
                        {
                            method: "POST",
                            headers: {
                                Authorization: `Bearer ${session.access_token}`,
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                imagePath: category.image_path
                            })
                        }
                    );

                    const result = await response.json();

                    if (!response.ok) {

                        console.warn(
                            "Image deletion failed:",
                            result.error
                        );

                        // Continue deleting the category

                    }

                }

                // ---------------------------------
                // Delete database record
                // ---------------------------------

                await Crud.remove(

    "delete_category_forever",

    {

        p_category_id: id

    }

);

            })()

        ]);

        showSuccess("Category deleted successfully.");

        await loadCategories();

    }

    catch (err) {

        console.error(err);

        showError(err.message);

    }

    finally {

        hideSpinner();

    }

};

// =========================================
// INITIALIZE
// =========================================

document.addEventListener("DOMContentLoaded", async () => {

    await loadLayout();

    initializeElements();

    refreshIcons();

    initImageUploader({
        inputId: "categoryImage",
        previewId: "preview-category",
        placeholderId: "placeholder-category",
        triggerId: "categoryImageTrigger"
    });

    initCameraUploader({
        cameraInputId: "categoryCameraInput",
        cameraButtonId: "categoryCameraBtn",
        previewId: "preview-category",
        placeholderId: "placeholder-category"
    });

    enableOutsideClickClose("categoryModal");

    bindEvents();

    await loadCategories();

});