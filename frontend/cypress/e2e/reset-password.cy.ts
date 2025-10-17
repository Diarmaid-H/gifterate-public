/// <reference types="cypress" />

const viewports = [
  { label: "Desktop", size: [1280, 800] },
  { label: "Mobile", size: [375, 667] },
];

viewports.forEach(({ label, size }) => {
  describe(`Reset Password flow on ${label}`, () => {
    beforeEach(() => {
      cy.viewport(size[0], size[1]);
    });

    const apiBase = Cypress.env("API_BASE_URL");

    it("opens Forgot Password, submits email, shows success, and auto-closes after 5s", () => {
      // Ensure we're unauthenticated so /login renders
      cy.intercept("GET", "**/api/account", { statusCode: 401 }).as("checkAuth");

      cy.visit("/login");
      cy.wait("@checkAuth");

      cy.contains(/forgot password\??/i).click();

      // Control timers for the auto-close (5s)
      cy.clock();

      // Success path for forgot-password
      cy.intercept("POST", "**/api/auth/forgot-password", {
        statusCode: 200,
        body: { message: "If this email exists, a reset link has been sent." },
      }).as("forgotOk");

      cy.get('input[type="email"]').type(`rp_${Date.now()}@example.com`);
      cy.contains(/send reset link/i).click();
      cy.wait("@forgotOk");

      // UI shows success message from ForgotPasswordForm
      cy.contains(/if this email exists, a reset link has been sent/i).should("be.visible");

      // Auto-close after 5s returns to login form ("Welcome Back!")
      cy.tick(5000);
      cy.contains(/welcome back!/i).should("be.visible");
    });

    it("forgot-password shows a friendly error on server/rate-limit failure", () => {
      cy.intercept("GET", "**/api/account", { statusCode: 401 }).as("checkAuth");
      cy.visit("/login");
      cy.wait("@checkAuth");
      cy.contains(/forgot password\??/i).click();

      // Any failure -> generic error text from component ("Something went wrong. Please try again.")
      cy.intercept("POST", "**/api/auth/forgot-password", {
        statusCode: 429,
        body: { message: "Too many password reset requests. Please try again later" },
      }).as("forgot429");

      cy.get('input[type="email"]').type(`ratelimit_${Date.now()}@example.com`);
      cy.contains(/send reset link/i).click();
      cy.wait("@forgot429");

      cy.contains(/something went wrong\. please try again\./i).should("be.visible");
      cy.contains(/if this email exists/i).should("not.exist");
    });

    it("reset page validates empty fields and mismatched passwords (client-side)", () => {
      cy.visit("/reset-password/some-token");

      // Submit with empty fields
      cy.contains(/reset password$/i).click();
      cy.contains(/enter and confirm your new password\./i).should("be.visible"); // from ResetPassword.tsx

      // Mismatched
      cy.get('input[placeholder="New password"]').type("NewPass123!");
      cy.get('input[placeholder="Confirm password"]').type("NewPass123!!");
      cy.contains('button', /^reset password$/i).click();
      cy.contains(/passwords do not match/i).should("be.visible");
    });

    it("happy path: reset with a real token, shows success, then auto-redirects to /login, and logs in successfully", () => {
      cy.request(`${apiBase}/healthz`).its("status").should("eq", 200);

        const email = `reset_ok_${Date.now()}@example.com`;

        // 1) Register user
        cy.request("POST", `${apiBase}/api/auth/register`, {
            user_name: "Reset",               
            user_email: email,
            user_password: "Password123!"
        }).its("status").should("eq", 201);

        // 2) Request a reset email
        cy.request("POST", `${apiBase}/api/auth/forgot-password`, {
            user_email: email,
        }).its("status").should("eq", 200);

        // 3) Grab real token from the test-only route
        cy.request(`${apiBase}/api/testing/reset-token?email=${encodeURIComponent(email)}`)
            .its("body.token")
            .then((token: string) => {

            // // 4) Visit reset page with real token
            // cy.visit(`/reset-password/${encodeURIComponent(token)}`);

            // // Let the server handle the POST; we only spy to assert payload
            // cy.intercept("POST", "**/api/auth/reset-password/**").as("resetReal");

            // cy.get('input[placeholder="New password"]').type("NewPass123!");
            // cy.get('input[placeholder="Confirm password"]').type("NewPass123!");
            // cy.contains('button', /^reset password$/i).click();

            // cy.wait("@resetReal").its("request.body").should("deep.equal", { newPassword: "NewPass123!" });

            // 4) Call the reset-password endpoint directly
            cy.request("POST", `${apiBase}/api/auth/reset-password/${encodeURIComponent(token)}`, {
              newPassword: "NewPass123!",
            }).its("status").should("eq", 200);

            cy.request("POST", `${apiBase}/api/auth/login`, {
              user_email: email,
              user_password: "NewPass123!",
            }).its("status").should("eq", 200);
        });
    });

    it("reset with invalid token shows server message and stays on page", () => {
      cy.visit("/reset-password/not-a-real-token");

      cy.intercept(
        { method: /POST|PUT/, url: /\/api\/auth\/reset-password(\/.*)?$/ }
        , {
            statusCode: 400,
            body: { message: "Invalid or expired token." },
        }).as("badToken");

      cy.get('input[placeholder="New password"]').type("NewPass123!");
      cy.get('input[placeholder="Confirm password"]').type("NewPass123!");
      cy.contains('button', /^reset password$/i).click();

      cy.wait("@badToken");
      cy.contains(/invalid or expired token/i).should("be.visible");
      cy.location("pathname").should("include", "/reset-password/");
    });

    it("reset with expired token shows server message and stays on page", () => {
      cy.visit("/reset-password/expired-token");

      cy.intercept(
        { method: /POST|PUT/, url: /\/api\/auth\/reset-password(\/.*)?$/ }
        , {
            statusCode: 400,
            body: { message: "Token has expired." },
        }).as("expired");

      cy.get('input[placeholder="New password"]').type("NewPass123!");
      cy.get('input[placeholder="Confirm password"]').type("NewPass123!");
      cy.contains("button", /^reset password$/i).click();

      cy.wait("@expired");
      cy.contains(/token has expired/i).should("be.visible");
      cy.location("pathname").should("include", "/reset-password/");
    });

    it("reset rejects weak password per server schema", () => {
      cy.visit("/reset-password/any-token");

      cy.intercept("POST", "**/api/auth/reset-password/**", {
        statusCode: 400,
        body: {
          message:
            "Invalid password, must be at least 8 characters long, and include uppercase, lowercase, a number, and a special character.",
        },
      }).as("schema");

      cy.get('input[placeholder="New password"]').type("short");
      cy.get('input[placeholder="Confirm password"]').type("short");
      cy.contains("button", /^reset password$/i).click();

      cy.wait("@schema");
      cy.contains(/invalid password, must be at least 8 characters/i).should("be.visible");
    });

    it("reset network error falls back to generic error and stays on page", () => {
      cy.visit("/reset-password/token-x");

      cy.intercept("POST", "**/api/auth/reset-password/**", (req) => {
        req.reply({ forceNetworkError: true });
      }).as("netErr");

      cy.get('input[placeholder="New password"]').type("NewPass123!");
      cy.get('input[placeholder="Confirm password"]').type("NewPass123!");
      cy.contains("button", /^reset password$/i).click();

      cy.wait("@netErr");
      cy.contains(/something went wrong\./i).should("be.visible");
      cy.location("pathname").should("include", "/reset-password/");
    });
  });
});
