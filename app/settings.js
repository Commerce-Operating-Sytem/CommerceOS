// =========================================
// CONFIG
// =========================================

const TABLE = "businesses";

let form;

let saveBtn;

let logoInput;

let logoPreview;

let logoPlaceholder;

let currentBusiness = null;

// =========================================
// INITIALIZE
// =========================================

function initializeElements() {

    form =
        document.getElementById(
            "businessSettingsForm"
        );

    saveBtn =
        document.getElementById(
            "saveSettingsBtn"
        );

    logoInput =
        document.getElementById(
            "businessLogo"
        );

    logoPreview =
        document.getElementById(
            "businessLogoPreview"
        );

    logoPlaceholder =
        document.getElementById(
            "logoPlaceholder"
        );

}

// =========================================
// EVENTS
// =========================================

function bindEvents() {

    form?.addEventListener(
        "submit",
        saveSettings
    );

    saveBtn?.addEventListener(
        "click",
        () => form.requestSubmit()
    );

    document
        .getElementById("uploadLogoBtn")
        ?.addEventListener(
            "click",
            () => logoInput.click()
        );

    logoInput?.addEventListener(
        "change",
        previewLogo
    );

    document
        .getElementById("removeLogoBtn")
        ?.addEventListener(
            "click",
            removeLogo
        );

}

// =========================================
// LOAD SETTINGS
// =========================================

async function loadSettings() {

    try {

showSpinner("Loading settings...");

        const businesses =
            await Crud.getAll(TABLE);

        currentBusiness =
            businesses[0];

        if (!currentBusiness) return;

        fillForm();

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
// FILL FORM
// =========================================

function fillForm() {

    const b =
        currentBusiness;

    document.getElementById(
        "businessName"
    ).value =
        b.business_name || "";

    document.getElementById(
        "businessTagline"
    ).value =
        b.tagline || "";

    document.getElementById(
        "businessCode"
    ).value =
        b.business_code || "";

    document.getElementById(
        "businessId"
    ).value =
        b.business_id || "";

    document.getElementById(
        "businessEmail"
    ).value =
        b.email || "";

    document.getElementById(
        "businessPhone"
    ).value =
        b.phone || "";

    document.getElementById(
        "businessWhatsapp"
    ).value =
        b.whatsapp || "";

    document.getElementById(
        "businessAddress"
    ).value =
        b.address || "";

    document.getElementById(
        "businessCurrency"
    ).value =
        b.currency || "NGN";

    document.getElementById(
        "businessHours"
    ).value =
        b.business_hours || "";

    document.getElementById(
        "facebook"
    ).value =
        b.facebook || "";

    document.getElementById(
        "tiktok"
    ).value =
        b.tiktok || "";

    document.getElementById(
        "pinterest"
    ).value =
        b.pinterest || "";

    document.getElementById(
        "createdAt"
    ).value =
        formatDate(
            b.created_at
        );

    document.getElementById(
        "updatedAt"
    ).value =
        formatDate(
            b.updated_at
        );

    if (b.logo_url) {

        logoPreview.src =
            b.logo_url;

        logoPreview.style.display =
            "block";

        logoPlaceholder.style.display =
            "none";

    }

}

// =========================================
// PREVIEW LOGO
// =========================================

function previewLogo() {

    const file =
        logoInput.files[0];

    if (!file) return;

    logoPreview.src =
        URL.createObjectURL(file);

    logoPreview.style.display =
        "block";

    logoPlaceholder.style.display =
        "none";

}

// =========================================
// REMOVE LOGO
// =========================================

function removeLogo() {

    logoInput.value = "";

    logoPreview.src = "";

    logoPreview.style.display =
        "none";

    logoPlaceholder.style.display =
        "flex";

}

// =========================================
// SAVE
// =========================================

async function saveSettings(e) {

    e.preventDefault();

    showLoading(
        saveBtn,
        "Saving..."
    );

    showSpinner(
        "Saving settings..."
    );

    try {

        let logo_url =
            currentBusiness?.logo_url || null;

        let logo_path =
            currentBusiness?.logo_path || null;

        // ==============================
        // Upload Logo
        // ==============================

        const logoFile =
            document.getElementById(
                "businessLogo"
            ).files[0];

        if (logoFile) {

            const {

                data: {

                    session

                },

                error

            } = await supabaseClient.auth.getSession();

            if (error) {

                throw error;

            }

            if (!session) {

                throw new Error(
                    "Your session has expired. Please sign in again."
                );

            }

            const formData =
                new FormData();

            formData.append(
                "businessId",
                currentBusiness.id
            );

            formData.append(
                "file",
                logoFile
            );

            const response =
                await fetch(

                    "https://eynhjfvcjjkhvtvanjjs.supabase.co/functions/v1/upload-business-logo",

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

            if (

                !response.ok ||

                !result.success

            ) {

                throw new Error(

                    result.error ||

                    "Failed to upload logo."

                );

            }

            logo_url =
                result.logo_url;

            logo_path =
                result.logo_path;

        }

        // ==============================
        // Payload
        // ==============================

        const payload = {

            business_name:

                document
                .getElementById(
                    "businessName"
                )
                .value
                .trim(),

            tagline:

                document
                .getElementById(
                    "businessTagline"
                )
                .value
                .trim(),

            email:

                document
                .getElementById(
                    "businessEmail"
                )
                .value
                .trim(),

            phone:

                document
                .getElementById(
                    "businessPhone"
                )
                .value
                .trim(),

            whatsapp:

                document
                .getElementById(
                    "businessWhatsapp"
                )
                .value
                .trim(),

            address:

                document
                .getElementById(
                    "businessAddress"
                )
                .value
                .trim(),

            currency:

                document
                .getElementById(
                    "businessCurrency"
                )
                .value,

            business_hours:

                document
                .getElementById(
                    "businessHours"
                )
                .value
                .trim(),

            facebook:

                document
                .getElementById(
                    "facebook"
                )
                .value
                .trim(),

            tiktok:

                document
                .getElementById(
                    "tiktok"
                )
                .value
                .trim(),

            pinterest:

                document
                .getElementById(
                    "pinterest"
                )
                .value
                .trim(),

            logo_url,

            logo_path

        };

        // ==============================
        // Update Business
        // ==============================

        await Crud.update(

            TABLE,

            currentBusiness.id,

            payload

        );

        showSuccess(
            "Settings updated successfully."
        );

        await loadSettings();

    }

    catch (err) {

        console.error(err);

        showError(

            err.message ||

            "Unable to save settings."

        );

    }

    finally {

        hideLoading(
            saveBtn
        );

        hideSpinner();

    }

}

// =========================================
// FORMAT DATE
// =========================================

function formatDate(date) {

    if (!date) return "";

    return new Date(date)
        .toLocaleString(
            undefined,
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

            await loadSettings();

            refreshIcons();

        }

        catch (err) {

            console.error(err);

            showError(
                err.message
            );

        }

    }
);