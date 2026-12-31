// =========================================
// CONFIG
// =========================================

const TABLE = "discounts";

// =========================================
// ELEMENTS
// =========================================

let form;

let discountGrid;
let emptyState;

let addBtn;
let emptyBtn;

let closeBtn;
let cancelBtn;

let searchInput;
let typeFilter;
let statusFilter;
let refreshBtn;

let modalTitle;

// =========================================
// DATA
// =========================================

let discounts = [];

let categories = [];

let products = [];

let editingDiscount = null;

// =========================================
// INITIALIZE
// =========================================

function initializeElements() {

    form =
        document.getElementById("discountForm");

    discountGrid =
        document.getElementById("discountGrid");

    emptyState =
        document.getElementById("emptyState");

    addBtn =
        document.getElementById("addDiscountBtn");

    emptyBtn =
        document.getElementById("emptyAddBtn");

    closeBtn =
        document.getElementById("closeModal");

    cancelBtn =
        document.getElementById("cancelModal");

    searchInput =
        document.getElementById("searchDiscount");

    typeFilter =
        document.getElementById("discountTypeFilter");

    statusFilter =
        document.getElementById("statusFilter");

    refreshBtn =
        document.getElementById("refreshDiscounts");

    modalTitle =
        document.getElementById("modalTitle");

}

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
    refreshDiscounts
);

    form?.addEventListener(
        "submit",
        saveDiscount
    );

    searchInput?.addEventListener(
        "input",
        filterDiscounts
    );

    typeFilter?.addEventListener(
        "change",
        filterDiscounts
    );

    statusFilter?.addEventListener(
        "change",
        filterDiscounts
    );

    document
        .querySelectorAll(
            'input[name="discountType"]'
        )
        .forEach(input => {

            input.addEventListener(
                "change",
                toggleDiscountType
            );

        });

    document
        .getElementById("discountAppliesTo")
        ?.addEventListener(
            "change",
            toggleApplyTarget
        );

}

// =========================================
// MODAL
// =========================================

function openModal() {

    editingDiscount = null;

    form.reset();

    modalTitle.textContent =
        "Create Discount";

    toggleDiscountType();

    toggleApplyTarget();

    openModalById("discountModal");

}

function closeModal() {

    editingDiscount = null;

    form.reset();

    closeModalById("discountModal");

}

// =========================================
// TOGGLE DISCOUNT TYPE
// =========================================

function toggleDiscountType() {

    const type =
        document.querySelector(
            'input[name="discountType"]:checked'
        )?.value;

    document
        .getElementById("couponCodeGroup")
        .classList.toggle(
            "hidden",
            type !== "coupon"
        );

}

// =========================================
// TOGGLE APPLY TARGET
// =========================================

function toggleApplyTarget() {

    const appliesTo =
        document.getElementById(
            "discountAppliesTo"
        ).value;

    document
        .getElementById("discountCategoryGroup")
        .classList.toggle(
            "hidden",
            appliesTo !== "category"
        );

    document
        .getElementById("discountProductGroup")
        .classList.toggle(
            "hidden",
            appliesTo !== "product"
        );

}

// =========================================
// UPDATE STATS
// =========================================

function updateStats() {

    let active = 0;

    let scheduled = 0;

    let expired = 0;

    let disabled = 0;

    let redemptions = 0;

    discounts.forEach(discount => {

        switch (getDiscountStatus(discount)) {

            case "active":

                active++;

                break;

            case "scheduled":

                scheduled++;

                break;

            case "expired":

                expired++;

                break;

            case "disabled":

                disabled++;

                break;

        }

        redemptions += Number(
            discount.redemption_count || 0
        );

    });

    const stats = {

        totalDiscounts: discounts.length,

        activeDiscounts: active,

        scheduledDiscounts: scheduled,

        couponUsage: redemptions,

        expiredDiscounts: expired,

        disabledDiscounts: disabled

    };

    Object.entries(stats).forEach(([id, value]) => {

        const element = document.getElementById(id);

        if (element) {

            element.textContent = value;

        }

    });

}

// =========================================
// FILTER
// =========================================

function filterDiscounts() {

    const search =

        searchInput.value
            .trim()
            .toLowerCase();

    const type =

        typeFilter.value;

    const status =

        statusFilter.value;

    const filtered = discounts.filter(discount => {

        const matchesSearch =

            !search ||

            discount.name
                ?.toLowerCase()
                .includes(search) ||

            discount.code
                ?.toLowerCase()
                .includes(search);

        const matchesType =

            !type ||

            discount.discount_type === type;

        const matchesStatus =

            !status ||

            getDiscountStatus(discount) === status;

        return (

            matchesSearch &&

            matchesType &&

            matchesStatus

        );

    });

    renderDiscounts(filtered);

    updateStats();

}

// =========================================
// REFRESH
// =========================================

async function refreshDiscounts() {

    try {

        showSpinner("Refreshing discounts...");

        await Promise.all([

            loadCategories(),

            loadProducts(),

            loadDiscounts()

        ]);

        filterDiscounts();

        refreshIcons();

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
// LOAD DISCOUNTS
// =========================================

async function loadDiscounts() {

    try {

showSpinner("Loading discounts...");

        discounts = await Crud.getAll(

            TABLE,

            {

                order: [

                    {

                        column: "created_at",

                        ascending: false

                    }

                ]

            }

        );

        filterDiscounts();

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
// LOAD CATEGORIES
// =========================================

async function loadCategories(){

    categories = await Crud.getAll(

        "categories",

        {

            order:[
                {
                    column:"name",
                    ascending:true
                }
            ]

        }

    );

    const select =

        document.getElementById(

            "discountCategory"

        );

    select.innerHTML =

        `<option value="">Select Category</option>`;

    categories.forEach(category=>{

        select.insertAdjacentHTML(

            "beforeend",

            `<option value="${category.id}">
                ${category.name}
            </option>`

        );

    });

}

// =========================================
// LOAD PRODUCTS
// =========================================

async function loadProducts(){

    products = await Crud.getAll(

        "products",

        {

            order:[
                {
                    column:"name",
                    ascending:true
                }
            ]

        }

    );

    const select =

        document.getElementById(

            "discountProduct"

        );

    select.innerHTML =

        `<option value="">Select Product</option>`;

    products.forEach(product=>{

        select.insertAdjacentHTML(

            "beforeend",

            `<option value="${product.id}">
                ${product.name}
            </option>`

        );

    });

}

// =========================================
// RENDER
// =========================================

function renderDiscounts(data = []) {

    discountGrid.innerHTML = "";

    if (!data.length) {

        discountGrid.style.display = "none";

        emptyState.style.display = "flex";

        refreshIcons();

        return;

    }

    emptyState.style.display = "none";

    discountGrid.style.display = "grid";

    data.forEach(discount => {

        discountGrid.insertAdjacentHTML(

            "beforeend",

            createDiscountCard(discount)

        );

    });

    refreshIcons();

}

// =========================================
// CARD TEMPLATE
// =========================================

function createDiscountCard(discount) {

    const status = getDiscountStatus(discount);

    return `

<div class="discount-card">

    <div class="discount-top">

        <div>

            <div class="discount-name">

                ${discount.name}

            </div>

            ${discount.code ? `

            <div class="discount-code">

                ${discount.code}

            </div>

            ` : ""}

        </div>

        <span class="status ${status}">

            ${capitalize(status)}

        </span>

    </div>

    <div class="discount-value">

        ${formatDiscount(discount)}

    </div>

<div class="discount-info">

    <span>

        Applies To:
        ${getAppliesToLabel(discount)}

    </span>

    <span>

        Starts:
        ${formatDate(discount.start_date)}

    </span>

    <span>

        Ends:
        ${formatDate(discount.end_date)}

    </span>

</div>

    <div class="discount-actions">

        <button

            class="icon-btn"

            onclick="editDiscount('${discount.id}')">

            <i data-lucide="pencil"></i>

        </button>

        <button

            class="icon-btn"

            onclick="deleteDiscount('${discount.id}')">

            <i data-lucide="trash-2"></i>

        </button>

    </div>

</div>

`;

}

// =========================================
// CAPITALIZE
// =========================================

function capitalize(text = "") {

    if (!text) return "";

    return text.charAt(0).toUpperCase() +

        text.slice(1);

}

// =========================================
// FORMAT DISCOUNT
// =========================================

function formatDiscount(discount) {

    if (!discount) return "";

    if (discount.value_type === "percentage") {
    return `${discount.discount_value}% OFF`;
}

if (discount.value_type === "free_shipping") {
    return "Free Shipping";
}

return `₦${Number(discount.discount_value).toLocaleString()} OFF`;

}

// =========================================
// FORMAT DATE
// =========================================

function formatDate(date) {

    if (!date) return "—";

    return new Date(date).toLocaleString(
        "en-NG",
        {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
            hour12: true
        }
    );

}

function toUtcISOString(value) {

    if (!value) return null;

    return new Date(value).toISOString();

}

// =========================================
// GET STATUS
// =========================================

function getDiscountStatus(discount) {

    if (!discount.is_active) {
    return "disabled";
}

    const now = new Date();

    const start =

        discount.start_date

            ? new Date(discount.start_date)

            : null;

    const end =

        discount.end_date

            ? new Date(discount.end_date)

            : null;

    if (start && start > now) {

        return "scheduled";

    }

    if (end && end < now) {

        return "expired";

    }

    return "active";

}

// =========================================
// GET CATEGORY NAME
// =========================================

function getCategoryName(id) {

    if (!id) return "—";

    const category = categories.find(

        item => item.id === id

    );

    return category?.name || "Unknown Category";

}

// =========================================
// GET PRODUCT NAME
// =========================================

function getProductName(id) {

    if (!id) return "—";

    const product = products.find(

        item => item.id === id

    );

    return product?.name || "Unknown Product";

}

// =========================================
// GET APPLIES TO LABEL
// =========================================

function getAppliesToLabel(discount) {

    switch (discount.applies_to) {

        case "category":

            return `Category • ${getCategoryName(discount.category_id)}`;

        case "product":

            return `Product • ${getProductName(discount.product_id)}`;

        case "all_products":

            return "All Products";

        default:

            return capitalize(

                discount.applies_to.replaceAll("_", " ")

            );

    }

}

// =========================================
// SAVE
// =========================================

async function saveDiscount(e) {

    e.preventDefault();

    const saveBtn =
        form.querySelector("#saveDiscountBtn");

    showLoading(saveBtn, "Saving...");
    showSpinner("Saving discount...");

    try {

        const appliesTo =
            document.getElementById(
                "discountAppliesTo"
            ).value;

        const payload = {

            discount_type:
                document.querySelector(
                    'input[name="discountType"]:checked'
                ).value,

            code:
                document.getElementById(
                    "discountCode"
                ).value.trim() || null,

            name:
                document.getElementById(
                    "discountName"
                ).value.trim(),

            applies_to:
                appliesTo,

            category_id:
                appliesTo === "category"
                    ? document.getElementById(
                          "discountCategory"
                      ).value || null
                    : null,

            product_id:
                appliesTo === "product"
                    ? document.getElementById(
                          "discountProduct"
                      ).value || null
                    : null,

            value_type:
                document.getElementById(
                    "discountValueType"
                ).value,

            discount_value:
                Number(
                    document.getElementById(
                        "discountValue"
                    ).value
                ) || 0,

            minimum_order_amount:
                Number(
                    document.getElementById(
                        "minimumOrder"
                    ).value
                ) || 0,

            usage_limit:
                Number(
                    document.getElementById(
                        "usageLimit"
                    ).value
                ) || null,

            start_date:
                toUtcISOString(
                    document.getElementById(
                        "startDate"
                    ).value
                ),

            end_date:
                toUtcISOString(
                    document.getElementById(
                        "endDate"
                    ).value
                ),

            is_active:
                document.getElementById(
                    "discountActive"
                ).checked

        };

        let discountId;

        // ======================================
        // CREATE / UPDATE
        // ======================================

        if (editingDiscount) {

            await Crud.update(
                TABLE,
                editingDiscount,
                payload
            );

            discountId =
                editingDiscount;

        }

        else {

            const created =
                await Crud.create(
                    TABLE,
                    payload
                );

            discountId =
                created.id;

        }

        // ======================================
        // APPLY TO PRODUCTS
        // ======================================

        const {

            error: applyError

        } = await supabaseClient.rpc(

            "apply_discount_to_products",

            {

                p_discount_id:
                    discountId,

                p_applies_to:
                    payload.applies_to,

                p_category_id:
                    payload.category_id,

                p_product_id:
                    payload.product_id

            }

        );

        if (applyError) {

            console.error(
                applyError
            );

            throw applyError;

        }

        showSuccess(

            editingDiscount

                ? "Discount updated."

                : "Discount created."

        );

        closeModal();

        await loadDiscounts();

    }

    catch (err) {

        console.error(err);

        showError(
            err.message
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

window.editDiscount = async function (id) {

    const discount = discounts.find(

        item => item.id === id

    );

    if (!discount) return;

    editingDiscount = id;

    modalTitle.textContent =
        "Edit Discount";

    document.querySelector(

        `input[name="discountType"][value="${discount.discount_type}"]`

    ).checked = true;

    document.getElementById(

        "discountCode"

    ).value = discount.code || "";

    document.getElementById(

        "discountName"

    ).value = discount.name || "";

    document.getElementById(

        "discountAppliesTo"

    ).value = discount.applies_to;

    document.getElementById(

        "discountCategory"

    ).value = discount.category_id || "";

    document.getElementById(

        "discountProduct"

    ).value = discount.product_id || "";

    document.getElementById(

        "discountValueType"

    ).value = discount.value_type;

    document.getElementById(

        "discountValue"

    ).value = discount.discount_value;

    document.getElementById(

        "minimumOrder"

    ).value = discount.minimum_order_amount || "";

    document.getElementById(

        "usageLimit"

    ).value = discount.usage_limit || "";

    document.getElementById(

        "startDate"

    ).value =

        discount.start_date

            ? discount.start_date.substring(0, 16)

            : "";

    document.getElementById(

        "endDate"

    ).value =

        discount.end_date

            ? discount.end_date.substring(0, 16)

            : "";

    document.getElementById(

        "discountActive"

    ).checked = discount.is_active;

    toggleDiscountType();

    toggleApplyTarget();

    openModalById(

        "discountModal"

    );

};

// =========================================
// DELETE
// =========================================

window.deleteDiscount = async function(id){

    const confirmed = confirm(
        "Delete this discount?"
    );

    if(!confirmed) return;

    try{

        showSpinner("Deleting discount...");

        const { error } = await supabaseClient
            .from("discounts")
            .delete()
            .eq("id", id);

        if(error){
            throw error;
        }

        showSuccess(
            "Discount deleted."
        );

        await loadDiscounts();

    }
    catch(err){

        console.error(err);

        showError(err.message);

    } finally {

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

                modalId: "discountModal",

                onClose: closeModal

            });

    await Promise.all([

    loadCategories(),

    loadProducts(),

    loadDiscounts()

]);

            filterDiscounts();
            refreshIcons();

        }

        catch (err) {

            console.error(err);

            showError(
                err.message ||
                "Unable to initialize Discounts page."
            );

        }

    }
);