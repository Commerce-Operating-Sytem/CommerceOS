document.addEventListener(

    "DOMContentLoaded",

    () => {

        const email =
        document.getElementById("loginEmail");

        const password =
        document.getElementById("loginPassword");

        const loginBtn =
        document.getElementById("loginSubmit");

        const error =
        document.getElementById("loginError");

        loginBtn?.addEventListener(

            "click",

            login

        );

        async function login() {

            error.textContent = "";

            const userEmail =
            email.value.trim();

            const userPassword =
            password.value.trim();

            if (!userEmail || !userPassword) {

                error.textContent =
                "Please enter your email and password.";

                return;

            }

            loginBtn.disabled = true;

            loginBtn.textContent =
            "Signing In...";

            try {

                // ==========================
                // AUTH LOGIN
                // ==========================

                const {

                    error: authError

                }

                =

                await supabaseClient.auth

                .signInWithPassword({

                    email: userEmail,

                    password: userPassword

                });

                if (authError)
                    throw authError;

                // ==========================
                // CHECK ROLE
                // ==========================

                const {

                    data: role,

                    error: roleError

                }

                =

                await supabaseClient.rpc(

                    "current_user_role"

                );

                if (roleError)
                    throw roleError;

                if (role !== "admin") {

                    await supabaseClient.auth.signOut();

                    throw new Error(
                        "Access denied."
                    );

                }

                // ==========================
                // CHECK BUSINESS
                // ==========================

                const {

                    data: business,

                    error: businessError

                }

                =

                await supabaseClient.rpc(

                    "current_business"

                );

                if (businessError)
                    throw businessError;

                const currentBusiness =
                business?.[0];

                if (!currentBusiness) {

                    await supabaseClient.auth.signOut();

                    throw new Error(
                        "Business not found."
                    );

                }

                if (!currentBusiness.is_active) {

                    await supabaseClient.auth.signOut();

                    throw new Error(
                        "This business has been deactivated."
                    );

                }

                // ==========================
                // SUCCESS
                // ==========================

                window.location.href =
                "dashboard.html";

            }

            catch (err) {

                console.error(err);

                error.textContent =
                err.message ||
                "Unable to sign in.";

            }

            finally {

                loginBtn.disabled = false;

                loginBtn.textContent =
                "Login";

            }

        }

    }

);