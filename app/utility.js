// ===============================
// LUCIDE INIT
// ===============================
document.addEventListener("DOMContentLoaded", () => {

  if (window.lucide) {
    lucide.createIcons();
  }

});

function refreshIcons() {

  if (window.lucide) {
    lucide.createIcons();
  }

}

// INTERNAL HELPERS
function show(preview, placeholder) {

  preview.classList.remove("hidden");

  placeholder.classList.add("hidden");

}

function reset(preview, placeholder) {

  preview.src = "";

  preview.classList.add("hidden");

  placeholder.classList.remove("hidden");

  setTimeout(() => {
    refreshIcons();
  }, 0);

}

// MAIN IMAGE ENGINE
function setImagePreview({
  previewId,
  placeholderId,
  file = null,
  imageUrl = null
}) {

  const preview =
    document.getElementById(previewId);

  const placeholder =
    document.getElementById(placeholderId);

  if (!preview || !placeholder) return;

  // FILE PREVIEW
  if (file) {

    const reader = new FileReader();

    reader.onload = (e) => {

      preview.src = e.target.result;

      show(preview, placeholder);

    };

    reader.readAsDataURL(file);

    return;

  }

  // EXISTING URL
  if (imageUrl) {

    preview.src = imageUrl;

    preview.onload = () => {

      show(preview, placeholder);

    };

    preview.onerror = () => {

      reset(preview, placeholder);

    };

    return;

  }

  // RESET
  reset(preview, placeholder);

}

// RESET API
function resetImagePreview({
  previewId,
  placeholderId,
  inputId,
  cameraInputId
}) {

  const preview =
    document.getElementById(previewId);

  const placeholder =
    document.getElementById(placeholderId);

  const input =
    document.getElementById(inputId);

  const cameraInput =
    document.getElementById(cameraInputId);

  if (input) input.value = "";
  if (cameraInput) cameraInput.value = "";

  if (!preview || !placeholder) return;

  reset(preview, placeholder);
}

// SHARED FILE HANDLER
function bindPreview({
  input,
  previewId,
  placeholderId
}) {

  if (!input) return;

  input.addEventListener("change", () => {

    const file =
      input.files?.[0];

    if (!file) return;

    setImagePreview({
      previewId,
      placeholderId,
      file
    });

  });

}

// GALLERY UPLOADER
function initImageUploader({
  inputId,
  previewId,
  placeholderId,
  triggerId
}) {

  const input =
    document.getElementById(inputId);

  const trigger =
    document.getElementById(triggerId);

  if (!input || !trigger) return;

  if (input.dataset.initialized === "true") {
    return;
  }

  input.dataset.initialized = "true";

  trigger.addEventListener("click", () => {

    input.click();

  });

  bindPreview({
    input,
    previewId,
    placeholderId
  });

}

// CAMERA UPLOADER
function initCameraUploader({
  cameraInputId,
  cameraButtonId,
  previewId,
  placeholderId
}) {

  const cameraInput =
    document.getElementById(
      cameraInputId
    );

  const cameraButton =
    document.getElementById(
      cameraButtonId
    );

  if (!cameraInput || !cameraButton) {
    return;
  }

  if (
    cameraInput.dataset.initialized ===
    "true"
  ) {
    return;
  }

  cameraInput.dataset.initialized =
    "true";

  cameraButton.addEventListener(
    "click",
    (e) => {

      e.stopPropagation();

      cameraInput.click();

    }
  );

  bindPreview({
    input: cameraInput,
    previewId,
    placeholderId
  });

}

// =========================================
// BUTTON LOADING
// =========================================

function showLoading(button, text = "Loading...") {

    if (!button) return;

    button.disabled = true;

    button.dataset.originalText = button.innerHTML;

    button.innerHTML = text;

}

function hideLoading(button) {

    if (!button) return;

    button.disabled = false;

    if (button.dataset.originalText) {

        button.innerHTML = button.dataset.originalText;

    }

}

// =========================================
// TOAST
// =========================================

function showToast(message, type = "success") {

    const toast = document.createElement("div");

    toast.className = `toast ${
        type === "success"
            ? "toast-success"
            : "toast-error"
    }`;

    toast.textContent = message;

    document.body.appendChild(toast);

    // Trigger animation
    requestAnimationFrame(() => {
        toast.classList.add("show");
    });

    // Remove after 3 seconds
    setTimeout(() => {

        toast.classList.remove("show");

        setTimeout(() => {
            toast.remove();
        }, 300);

    }, 3000);

}

function showSuccess(message) {

    showToast(message, "success");

}

function showError(message) {

    showToast(message, "error");

}

// =========================================
// MODALS
// =========================================

function openModalById(
    modalId,
    overlayId = "overlay"
) {

    const modal =
        document.getElementById(modalId);

    const overlay =
        document.getElementById(overlayId);

    modal?.classList.add("show");

    overlay?.classList.add("show");

}

function closeModalById(
    modalId,
    overlayId = "overlay"
) {

    const modal =
        document.getElementById(modalId);

    const overlay =
        document.getElementById(overlayId);

    modal?.classList.remove("show");

    overlay?.classList.remove("show");

}

function enableOutsideClickClose({

    modalId,

    overlayId = "overlay",

    onClose

}) {

    const modal =
        document.getElementById(modalId);

    const overlay =
        document.getElementById(overlayId);

    if (!modal || !overlay) return;

    // Prevent duplicate listeners
    if (overlay.dataset.modalBound === modalId) return;

    overlay.dataset.modalBound = modalId;

    overlay.addEventListener("click", () => {

        if (typeof onClose === "function") {

            onClose();

            return;

        }

        closeModalById(
            modalId,
            overlayId
        );

    });

}

// =========================================
// DELAY SPINNER
// =========================================
function delay(ms) {

    return new Promise(resolve => setTimeout(resolve, ms));

}