/// <reference types="cypress" />

// cypress/e2e/account.cy.ts

const accountViewports = [
  { label: "Desktop", size: [1280, 800] },
  { label: "Mobile", size: [375, 667] }
];

accountViewports.forEach(({ label, size }) => {
    describe(`Account Page on ${label}`, () => {
        //const api = apiBase;

        const mockUser = {
            user_email: "acct@example.com",
            user_name: "Tester",
            user_is_google_user: false,
        };

        const mockUserGoogle = {
            user_email: "google@example.com",
            user_name: "GUser",
            user_is_google_user: true,
        };

        function visitAccountAuthed() {
            cy.intercept("GET", "**/api/account", { statusCode: 200, body: mockUser }).as("getAccount");
            cy.visit("/account");
            cy.wait("@getAccount");
        }

        beforeEach(() => {
            cy.viewport(size[0], size[1]);
        });

        const apiBase = Cypress.env("API_BASE_URL");

        it("shows loading then renders account content", () => {
            

            cy.intercept("GET", "**/api/account", (req) => {
                req.on("response", (res) => {}); // no-op
                // delay the response to see loading
            }).as("getAccountSlow");

            // Simulate a delayed success
            cy.intercept("GET", "**/api/account", {
                delay: 600,
                statusCode: 200,
                body: {
                user_email: "acct@example.com",
                user_name: "Tester",
                user_is_google_user: false,
                },
            }).as("getAccount");

            cy.visit("/account");
            cy.contains("Loading account details...").should("be.visible"); // loading state
            cy.wait("@getAccount");
            cy.contains("Loading account details...").should("not.exist");
            cy.get('[data-testid="account-heading"]').should("contain.text", "Account");
        });

        it("loads account and shows user details", () => {
            visitAccountAuthed();

            cy.visit("/account");
            cy.wait("@getAccount");

            cy.get('[data-testid="account-heading"]').should("contain.text", "Account");
            cy.contains("Account first name").should("exist");
            cy.contains("Account email").should("exist");
            cy.contains("strong", mockUser.user_name).should("exist");
            cy.contains("strong", mockUser.user_email).should("exist");
        });

        it("redirects to /login when unauthorized (401) fetching account", () => {
            cy.intercept("GET", "**/api/account", { statusCode: 401 }).as("getAccount401");
            cy.visit("/account");
            cy.wait("@getAccount401");
            cy.location("pathname").should("eq", "/login");
        });

        it("redirects to /login when /api/account returns 400", () => {
            cy.intercept("GET", "**/api/account", { statusCode: 400, body: { message: "Bad request" } }).as("get400");
            cy.visit("/account");
            cy.wait("@get400");
            cy.location("pathname").should("eq", "/login");
        });

        it("redirects to /login when /api/account returns 500", () => {
            cy.intercept("GET", "**/api/account", { statusCode: 500, body: { message: "Server error" } }).as("get500");
            cy.visit("/account");
            cy.wait("@get500");
            cy.location("pathname").should("eq", "/login");
        });

        it("updates name successfully and reflects new value", () => {
            visitAccountAuthed();
            cy.intercept("PUT", "**/api/account/name", { statusCode: 200, body: { message: "Name updated successfully ", user_name: "NewName" } }).as("putName");

            cy.visit("/account");
            cy.wait("@getAccount");

            cy.get('input[placeholder="Enter your first name"]').clear().type("NewName");
            cy.contains("button", "Update name").click();

            cy.wait("@putName").then(({ request, response }) => {
            expect(request.body).to.deep.equal({ user_name: "NewName" });
            });

            // Simulate backend success payload and UI update
            cy.contains("p", /^Account first name:/i)
                .find("strong")
                .should("have.text", "NewName");
        });

        it("shows inline error when name update fails", () => {
            visitAccountAuthed();
            cy.intercept("PUT", "**/api/account/name", {
                statusCode: 400,
                body: { message: "Invalid name provided." },
            }).as("putNameBad");

            cy.visit("/account");
            cy.wait("@getAccount");

            cy.get('input[placeholder="Enter your first name"]').type("X");
            cy.contains("button", "Update name").click();
            cy.wait("@putNameBad");

            cy.contains("Invalid name provided.").should("be.visible");
        });

        it("name retry: shows inline error then clears it and resets input on success", () => {
            // Initial state
            visitAccountAuthed();
            cy.visit("/account");
            cy.wait("@getAccount");

            // First attempt: 400 with inline error
            cy.intercept("PUT", "**/api/account/name", {
                statusCode: 400,
                body: { message: "Invalid name provided." },
            }).as("putBad");

            cy.get('input[placeholder="Enter your first name"]').type("X");
            cy.contains("button", "Update name").click();
            cy.wait("@putBad");
            cy.contains("Invalid name provided.").should("be.visible");

            // Second attempt: success clears error and input
            cy.intercept("PUT", "**/api/account/name", {
                statusCode: 200,
                body: { message: "Name updated successfully", user_name: "NewName" },
            }).as("putOk");

            cy.get('input[placeholder="Enter your first name"]').clear().type("NewName");
            cy.contains("button", "Update name").click();
            cy.wait("@putOk");

            cy.contains("Invalid name provided.").should("not.exist");               // error cleared
            cy.get('input[placeholder="Enter your first name"]').should("have.value", ""); // input reset
            cy.contains("p", /^Account first name:/i).find("strong").should("have.text", "NewName");
        });

        it("name update: 500 shows fallback error and keeps old name", () => {
            visitAccountAuthed();

            cy.intercept("PUT", "**/api/account/name", {
                statusCode: 500,
                body: {}, // trigger client fallback message "Error updating name."
            }).as("putName500");

            cy.get('input[placeholder="Enter your first name"]').clear().type("NewName");
            cy.contains("button", "Update name").click();

            cy.wait("@putName500");
            cy.contains("Error updating name.").should("be.visible");

            // The summary still shows the original name (Tester)
            cy.contains("p", /^Account first name:/i)
                .find("strong")
                .should("have.text", mockUser.user_name);
        });

        it("updates email: shows alert + top success banner", () => {
            visitAccountAuthed();
            cy.intercept("PUT", "**/api/account/email", {
                statusCode: 200,
                body: { 
                    message: "Verification email sent to your new address. Please confirm to complete the update.", 
                    user_email: "new@example.com" 
                },
            }).as("putEmail");

            cy.visit("/account");
            cy.wait("@getAccount");

            cy.window().then(win => cy.stub(win, "alert").as("alert"));

            cy.get('input[placeholder="Enter your email"]').type("new@example.com");
            cy.contains("button", "Update email").click();

            cy.wait("@putEmail").its("request.body").should("deep.equal", { user_email: "new@example.com" });
            cy.get("@alert").should("have.been.calledWith", "Verification email sent to your new address. Please confirm to complete the update.");

            // Banner set by Account.tsx via setEmailUpdateMessage
            cy.contains("Verification email sent to your new address. Please confirm to complete the update.").should("be.visible");

            cy.contains(/Account email:/i).should("exist");
            cy.contains("strong", mockUser.user_email).should("exist");
        });

        it("email update validation error (400) shows inline error", () => {
            visitAccountAuthed();
            cy.intercept("PUT", "**/api/account/email", {
                statusCode: 400,
                body: { message: "Invalid email provided." },
            }).as("putEmailBad");

            cy.visit("/account");
            cy.wait("@getAccount");

            cy.get('input[placeholder="Enter your email"]').type("bad@");
            cy.contains("button", "Update email").click();

            cy.wait("@putEmailBad");
            cy.contains("Invalid email provided.").should("be.visible"); // emailError inline :contentReference[oaicite:3]{index=3}
        });

        it("email update conflict (400) shows inline error", () => {
            visitAccountAuthed();
            cy.intercept("PUT", "**/api/account/email", {
                statusCode: 400,
                body: { message: "Cannot update to this email address." },
            }).as("putEmailConflict");

            cy.visit("/account");
            cy.wait("@getAccount");

            cy.get('input[placeholder="Enter your email"]').type("used@example.com");
            cy.contains("button", "Update email").click();

            cy.wait("@putEmailConflict");
            cy.contains("Cannot update to this email address.").should("be.visible");
        });

        it("email update: 500 shows inline error and no alert", () => {
            visitAccountAuthed();

            cy.window().then(win => cy.stub(win, "alert").as("alert"));

            cy.intercept("PUT", "**/api/account/email", {
                statusCode: 500,
                body: { message: "Server error, please try again." },
            }).as("putEmail500");

            cy.get('input[placeholder="Enter your email"]').type("new@example.com");
            cy.contains("button", "Update email").click();

            cy.wait("@putEmail500");
            cy.contains("Server error, please try again.").should("be.visible");
            cy.get("@alert").should("not.have.been.called");
        });

        it("email retry: inline error clears, input resets, banner shows on success", () => {
           visitAccountAuthed();
            cy.visit("/account");
            cy.wait("@getAccount");

            cy.intercept("PUT", "**/api/account/email", {
                statusCode: 400,
                body: { message: "Invalid email provided." },
            }).as("emailBad");

            cy.get('input[placeholder="Enter your email"]').type("bad@");
            cy.contains("button", "Update email").click();
            cy.wait("@emailBad");
            cy.contains("Invalid email provided.").should("be.visible");

            cy.intercept("PUT", "**/api/account/email", {
                statusCode: 200,
                body: {
                message: "Verification email sent to your new address. Please confirm to complete the update.",
                user_email: "new@example.com",
                },
            }).as("emailOk");

            cy.get('input[placeholder="Enter your email"]').clear().type("new@example.com");
            cy.contains("button", "Update email").click();
            cy.wait("@emailOk");

            cy.contains("Invalid email provided.").should("not.exist"); // error cleared
            cy.get('input[placeholder="Enter your email"]').should("have.value", ""); // input reset
            cy.contains("Verification email sent to your new address. Please confirm to complete the update.")
                .should("be.visible"); // banner
        });

        it("password update: client validations (missing current & mismatch)", () => {
            visitAccountAuthed();
            cy.visit("/account");
            cy.wait("@getAccount");

            // Missing current password
            cy.get('input[placeholder="Enter new password"]').type("NewPass123!");
            cy.get('input[placeholder="Confirm new password"]').type("NewPass123!");
            cy.contains("button", "Update password").click();
            cy.contains("Please enter your current password.").should("be.visible");

            // Mismatch
            cy.get('input[placeholder="Enter current password"]').type("OldPass!");
            cy.get('input[placeholder="Enter new password"]').clear().type("NewPass123!");
            cy.get('input[placeholder="Confirm new password"]').clear().type("OtherPass123!");
            cy.contains("button", "Update password").click();
            cy.contains("Passwords do not match!").should("be.visible");
        });

        it("password update: 401 current password incorrect", () => {
            visitAccountAuthed();
            cy.intercept("PUT", "**/api/account/password", {
                statusCode: 401,
                body: { message: "Current password is incorrect" },
            }).as("putPwBad");

            cy.visit("/account");
            cy.wait("@getAccount");

            cy.get('input[placeholder="Enter current password"]').type("Wrong!");
            cy.get('input[placeholder="Enter new password"]').type("NewPass123!");
            cy.get('input[placeholder="Confirm new password"]').type("NewPass123!");
            cy.contains("button", "Update password").click();

            cy.wait("@putPwBad").its("request.body").should("deep.equal", {
                currentPassword: "Wrong!",
                newPassword: "NewPass123!",
            });

            // Error is surfaced by AccountLayout catching thrown Error from Account.tsx 
            cy.contains("Current password is incorrect").should("be.visible");
        });

        it("password update: 400 validation message is shown (no alert)", () => {
            visitAccountAuthed();

            cy.window().then(win => cy.stub(win, "alert").as("alert"));

            cy.intercept("PUT", "**/api/account/password", {
                statusCode: 400,
                body: { message: '"newPassword" length must be at least 8 characters long' },
            }).as("pw400");

            cy.get('input[placeholder="Enter current password"]').type("oldPass1!");
            cy.get('input[placeholder="Enter new password"]').type("short");
            cy.get('input[placeholder="Confirm new password"]').type("short");
            cy.contains("button", "Update password").click();

            cy.wait("@pw400");
            cy.contains("length must be at least 8").should("be.visible");
            cy.get("@alert").should("not.have.been.called");
        });

        it("password update: 400 same-as-old is blocked with message", () => {
            visitAccountAuthed();
            cy.intercept("PUT", "**/api/account/password", {
                statusCode: 400,
                body: { message: "New password cannot be the same as the old one" },
            }).as("putPwSame");

            cy.visit("/account");
            cy.wait("@getAccount");

            cy.get('input[placeholder="Enter current password"]').type("OldPass!");
            cy.get('input[placeholder="Enter new password"]').type("OldPass!");
            cy.get('input[placeholder="Confirm new password"]').type("OldPass!");
            cy.contains("button", "Update password").click();

            cy.wait("@putPwSame");
            cy.contains("New password cannot be the same as the old one").should("be.visible");
        });

        it("password update: successful path shows alert + success badge", () => {
            visitAccountAuthed();
            cy.intercept("PUT", "**/api/account/password", {
                statusCode: 201,
                body: { message: "Password updated successfully!" },
            }).as("putPassword");

            cy.visit("/account");
            cy.wait("@getAccount");

            cy.window().then(win => cy.stub(win, "alert").as("alert"));

            cy.get('input[placeholder="Enter current password"]').type("OldPass!");
            cy.get('input[placeholder="Enter new password"]').type("NewPass123!");
            cy.get('input[placeholder="Confirm new password"]').type("NewPass123!");
            cy.contains("button", "Update password").click();

            cy.wait("@putPassword").its("request.body").should("deep.equal", {
                currentPassword: "OldPass!",
                newPassword: "NewPass123!",
            });

            cy.get("@alert").should("have.been.calledWith", "Password updated successfully");
            cy.contains("Password updated successfully!").should("be.visible"); // success badge in AccountLayout
        });

        it("password: 500 shows generic error; success clears inputs + badge", () => {
            visitAccountAuthed();
            cy.visit("/account");
            cy.wait("@getAccount");

            // 500 = generic message path from Account.tsx (no specific response.message)
            cy.intercept("PUT", "**/api/account/password", { statusCode: 500 }).as("pw500");

            cy.get('input[placeholder="Enter current password"]').type("Old!");
            cy.get('input[placeholder="Enter new password"]').type("NewPass123!");
            cy.get('input[placeholder="Confirm new password"]').type("NewPass123!");
            cy.contains("button", "Update password").click();
            cy.wait("@pw500");
            cy.contains("Error updating password, please try again").should("be.visible");
            // now success
            cy.intercept("PUT", "**/api/account/password", {
                statusCode: 201,
                body: { message: "Password updated successfully!" },
            }).as("pwOk");

            cy.contains("button", "Update password").click();
            cy.wait("@pwOk");
            cy.contains("Password updated successfully!").should("be.visible"); // badge

            cy.get('input[placeholder="Enter current password"]').should("have.value", "");
            cy.get('input[placeholder="Enter new password"]').should("have.value", "");
            cy.get('input[placeholder="Confirm new password"]').should("have.value", "");
        });

        it("Google user can still update name successfully", () => {
            cy.intercept("GET", "**/api/account", {
                statusCode: 200,
                body: { user_email: "g@example.com", user_name: "GUser", user_is_google_user: true },
            }).as("getGoogle");

            cy.intercept("PUT", "**/api/account/name", {
                statusCode: 200,
                body: { message: "Name updated successfully", user_name: "GNew" },
            }).as("putName");

            cy.visit("/account");
            cy.wait("@getGoogle");

            // Email/password blocks are hidden for Google users
            cy.contains("Your email is linked to your Google account and cannot be changed.").should("be.visible");
            cy.contains("Password").should("not.exist");

            cy.get('input[placeholder="Enter your first name"]').clear().type("GNew");
            cy.contains("button", "Update name").click();
            cy.wait("@putName");

            cy.contains("p", /^Account first name:/i).find("strong").should("have.text", "GNew");
        });

        it("Google user: cannot update email or password; sees explanatory text", () => {
            cy.intercept("GET", "**/api/account", { statusCode: 200, body: mockUserGoogle }).as("getAccount");

            cy.visit("/account");
            cy.wait("@getAccount");

            // Email + Password sections are conditionally hidden for Google users, message is shown :contentReference[oaicite:9]{index=9}
            cy.contains("Email").should("be.visible");
            cy.contains("Your email is linked to your Google account and cannot be changed.").should("be.visible");
            cy.contains("button", "Update email").should("not.exist");
            cy.get('input[placeholder="Enter your email"]').should("not.exist");

            // Entire password section is hidden for Google users :contentReference[oaicite:10]{index=10}
            cy.contains("Password").should("not.exist");
            cy.contains("button", "Update password").should("not.exist");

            // But name is still editable
            cy.get('input[placeholder="Enter your first name"]').should("exist");
        });

        it("logs out and navigates to /login", () => {
            visitAccountAuthed();
            cy.intercept("POST", "**/api/auth/logout", { statusCode: 200, body: { message: "Logged out" } }).as("logout");

            cy.visit("/account");
            cy.wait("@getAccount");

            cy.contains("button", "Logout").click();
            cy.wait("@logout");
            cy.location("pathname").should("eq", "/login");
        });

        it("logout network error → stays on /account", () => {
            visitAccountAuthed();

            cy.intercept("POST", "**/api/auth/logout", { forceNetworkError: true }).as("logoutNetErr");

            cy.contains("button", "Logout").click();
            cy.wait("@logoutNetErr");

            cy.location("pathname").should("eq", "/account"); // error just logged, no redirect :contentReference[oaicite:5]{index=5}
        });

        it("logout double-click still logs out (idempotent UI)", () => {
            visitAccountAuthed();
            cy.intercept("POST", "**/api/auth/logout", {
            statusCode: 200,
            body: { message: "Logged out successfully!" },
            }).as("logout");

            cy.contains("button", "Logout").dblclick();
            cy.wait("@logout");
            cy.location("pathname").should("eq", "/login");
        });

        it("logout 401/unauthorized → stays on /account (no redirect, no alert)", () => {
            visitAccountAuthed();

            cy.intercept("POST", "**/api/auth/logout", { statusCode: 401, body: { message: "Unauthorized" } }).as("logout401");

            cy.window().then(win => cy.stub(win, "alert").as("alert")); // ensure no unexpected alerts
            cy.contains("button", "Logout").click();
            cy.wait("@logout401");

            cy.location("pathname").should("eq", "/account"); // no navigate on error :contentReference[oaicite:4]{index=4}
            cy.get("@alert").should("not.have.been.called");
        });

        it("deletes account after confirming and navigates to login", () => {
            visitAccountAuthed();
            cy.intercept("DELETE", "**/api/account/delete", { statusCode: 200, body: { message: "Account deleted successfully!" } }).as("del");

            cy.visit("/account");
            cy.wait("@getAccount");

            cy.window().then(win => cy.stub(win, "alert").as("alert"));

            cy.contains("button", "Delete account").click();
            cy.contains("Are you sure?").should("be.visible"); // modal
            cy.contains("button", "Confirm").click();

            cy.wait("@del");
            cy.get("@alert").should("have.been.calledWith", "Account deleted successfully!");
            cy.location("pathname").should("eq", "/login");
        });

        it("open confirm modal, cancel closes it (no request made)", () => {
            visitAccountAuthed();

            // Watch delete endpoint to ensure it is NOT called
            cy.intercept("DELETE", "**/api/account/delete").as("del");

            cy.contains("button", "Delete account").click();
            cy.contains("Are you sure?").should("be.visible"); // modal content from layout :contentReference[oaicite:6]{index=6}

            cy.contains("button", "Cancel").click(); // cancel button closes modal :contentReference[oaicite:7]{index=7}
            cy.contains("Are you sure?").should("not.exist");

            // Assert no delete call occurred
            cy.wait(300); // brief tick for any stray requests
            cy.get("@del.all").should("have.length", 0);
        });

        it("modal can be closed via X button, no request", () => {
            visitAccountAuthed();

            cy.intercept("DELETE", "**/api/account/delete").as("del");

            cy.contains("button", "Delete account").click();
            cy.contains("Are you sure?").should("be.visible");

            cy.contains("button", "X").click(); // ‘X’ close in the header :contentReference[oaicite:8]{index=8}
            cy.contains("Are you sure?").should("not.exist");

            cy.wait(300);
            cy.get("@del.all").should("have.length", 0);
        });

        it("delete 401/unauthorized → modal closes, stays on /account (no alert)", () => {
            visitAccountAuthed();

            cy.intercept("DELETE", "**/api/account/delete", { statusCode: 401, body: { message: "Unauthorized" } }).as("del401");

            cy.window().then(win => cy.stub(win, "alert").as("alert"));

            cy.contains("button", "Delete account").click();
            cy.contains("Are you sure?").should("be.visible");
            cy.contains("button", "Confirm").click();

            cy.wait("@del401");
            cy.contains("Are you sure?").should("not.exist"); // layout hides modal after Confirm click :contentReference[oaicite:12]{index=12}
            cy.location("pathname").should("eq", "/account"); // no navigate on error (error just logged) :contentReference[oaicite:13]{index=13}
            cy.get("@alert").should("not.have.been.called");
        });

        it("delete 500/server error → modal closes, stays on /account", () => {
            visitAccountAuthed();

            cy.intercept("DELETE", "**/api/account/delete", { statusCode: 500, body: { message: "Server error" } }).as("del500");

            cy.contains("button", "Delete account").click();
            cy.contains("Are you sure?").should("be.visible");
            cy.contains("button", "Confirm").click();

            cy.wait("@del500");
            cy.contains("Are you sure?").should("not.exist");
            cy.location("pathname").should("eq", "/account"); // no redirect on error :contentReference[oaicite:14]{index=14}
        });

        it("delete network error → modal closes, stays on /account", () => {
            visitAccountAuthed();

            cy.intercept("DELETE", "**/api/account/delete", { forceNetworkError: true }).as("delNetErr");

            cy.contains("button", "Delete account").click();
            cy.contains("Are you sure?").should("be.visible");
            cy.contains("button", "Confirm").click();

            cy.wait("@delNetErr");
            cy.contains("Are you sure?").should("not.exist");
            cy.location("pathname").should("eq", "/account");
        });
    });
});
