// ======================================
// LOAD LAYOUT
// ======================================

async function loadLayout() {

    const container =
        document.getElementById("layout-container");

    if (!container) return;

    try {

        const response =
            await fetch("layout.html");

        container.innerHTML =
            await response.text();

        if (window.lucide) {

            lucide.createIcons();

        }

        await loadSidebarBusiness();

        initSidebar();

        setActiveNav();

        initLogout();

    }

    catch (err) {

        console.error(
            "Unable to load layout.",
            err
        );

    }

}

function setActiveNav() {

    const currentPage =
        window.location.pathname
            .split("/")
            .pop();

    document
        .querySelectorAll(".sidebar nav a")
        .forEach(link => {

            link.classList.remove("active");

            const href =
                link.getAttribute("href");

            if (href === currentPage) {

                link.classList.add("active");

            }

        });

}

// ======================================
// SIDEBAR
// ======================================

function initSidebar() {

    const sidebar =
        document.getElementById("sidebar");

    const overlay =
        document.getElementById("overlay");

    const menuBtn =
        document.getElementById("menuBtn");

    if (!sidebar || !overlay || !menuBtn) return;

    function openSidebar() {

        sidebar.classList.add("show");
        overlay.classList.add("show");

    }

    function closeSidebar() {

        sidebar.classList.remove("show");
        overlay.classList.remove("show");

    }

    menuBtn.addEventListener("click", () => {

        if (sidebar.classList.contains("show")) {

            closeSidebar();

        } else {

            openSidebar();

        }

    });

    overlay.addEventListener("click", closeSidebar);

    document.addEventListener("keydown", (e) => {

        if (e.key === "Escape") {

            closeSidebar();

        }

    });

    window.addEventListener("resize", () => {

        if (window.innerWidth > 768) {

            closeSidebar();

        }

    });

    const links =
        document.querySelectorAll(".sidebar nav a");

    links.forEach(link => {

        link.addEventListener("click", () => {

            if (window.innerWidth <= 768) {

                closeSidebar();

            }

        });

    });

}

// ======================================
// LOAD SIDEBAR BUSINESS
// ======================================

async function loadSidebarBusiness() {

    try {

        // ======================================
        // Ensure user is authenticated
        // ======================================

        const {

            data: {

                user

            },

            error: authError

        } = await supabaseClient.auth.getUser();

        if (authError) throw authError;

        if (!user) return;

        // ======================================
        // Get current business
        // ======================================

        const {

            data: businesses,

            error: businessError

        } = await supabaseClient.rpc(

            "current_business"

        );

        if (businessError) throw businessError;

        const business = businesses?.[0];

        if (!business) return;

        // ======================================
        // Update sidebar
        // ======================================

        const logo = document.getElementById(

            "sidebarLogo"

        );

        const name = document.getElementById(

            "sidebarBusinessName"

        );

        if (name) {

            name.textContent =

                business.business_code ||

                business.business_name ||

                "CommerceOS";

        }

        if (logo) {

            logo.src =

                business.logo_url

                    ? `${business.logo_url}?t=${Date.now()}`

                    : "https://eynhjfvcjjkhvtvanjjs.supabase.co/storage/v1/object/public/logo-images/CommerceOS.png";

        }

    }

    catch (err) {

        console.error(

            "Unable to load sidebar business.",

            err

        );

    }

}

// ======================================
// LOGOUT
// ======================================

function initLogout() {

    const logoutBtn =

        document.getElementById(

            "logoutBtn"

        );

    if (!logoutBtn) return;

    logoutBtn.addEventListener(

        "click",

        async (e) => {

            e.preventDefault();

            try {

                showSpinner(

                    "Logging out..."

                );

                // Sign out of Supabase

                await supabaseClient.auth.signOut();

                // Clear stored data

                localStorage.removeItem(

                    "userSession"

                );

                sessionStorage.clear();

                // Redirect to login

                window.location.href =

                    "login.html";

            }

            catch (err) {

                console.error(

                    "Logout error:",

                    err

                );

                hideSpinner();

            }

        }

    );

}

// =========================================
// PAGE SPINNER
// =========================================

function showSpinner(message = "Loading... Please wait") {

    const spinner = document.getElementById("loading-spinner");

    if (!spinner) {
        console.warn("Spinner not found.");
        return;
    }

    const text = spinner.querySelector("#spinnerText");

    if (text) {
        text.textContent = message;
    }

    spinner.classList.remove("hidden");
}

function hideSpinner() {

    const spinner = document.getElementById("loading-spinner");

    if (spinner) {
        spinner.classList.add("hidden");
    }

}