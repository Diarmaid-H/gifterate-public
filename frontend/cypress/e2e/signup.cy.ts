/// <reference types="cypress" />

// cypress/e2e/signup.cy.ts

const signupViewports = [
  { label: "Desktop", size: [1280, 800] },
  { label: "Mobile", size: [375, 667] }
];

const apiBase = Cypress.env("API_BASE_URL");

signupViewports.forEach(({ label, size }) => {
  describe(`Signup Page on ${label}`, () => {
    const name = "Diarmaid";
    const email = `testuser_${Date.now()}@example.com`;
    const password = "Password123!";

    beforeEach(() => {
      cy.visit("/signup");
      cy.viewport(size[0], size[1]);
    });

    it("renders required fields and toggles password visibility", () => {
      // Fields exist
      cy.get("#nameSignUp").should("exist").and("have.attr", "placeholder", "Enter your first name");
      cy.get("#emailSignUp").should("exist").and("have.attr", "placeholder", "Enter your email");
      cy.get("#passwordSignUp").should("exist").and("have.attr", "placeholder", "Enter your password");

      // Default is password type
      cy.get("#passwordSignUp").should("have.attr", "type", "password");

      // Toggle to show
      cy.contains("button", "(Show)").click();
      cy.get("#passwordSignUp").should("have.attr", "type", "text");
      cy.contains("button", "(Hide)").should("exist");

      // Toggle back to hide
      cy.contains("button", "(Hide)").click();
      cy.get("#passwordSignUp").should("have.attr", "type", "password");
    });

    it("opens and closes the Terms & Conditions modal", () => {
      // Open via the link/button on the form
      cy.get('[data-testid="terms-modal"]').click();

      // Assert modal is visible by role + label (no test-id needed on the dialog)
      cy.get('[role="dialog"][aria-label="Terms & Conditions"]').should("be.visible");

      // Close using the × button inside the dialog
      cy.get('[role="dialog"][aria-label="Terms & Conditions"]')
        .contains("button", "×")
        .click();

      // Modal is gone
      cy.get('[role="dialog"][aria-label="Terms & Conditions"]').should("not.exist");
    });

    it("submits successfully and shows the confirmation card (no redirect)", () => {
      cy.intercept("POST", "**/api/auth/register", {
        statusCode: 201,
        body: {
          message: "User registered successfully! Check your email to verify your account.",
          user_id: 123,
        },
      }).as("register");

      // Fill fields
      cy.get("#nameSignUp").type(name);
      cy.get("#emailSignUp").type(email);
      cy.get("#passwordSignUp").type(password);

      // Submit
      cy.get('[data-testid="signup-button"]').click();

      // Verify payload
      cy.wait("@register")
        .its("request.body")
        .should("deep.equal", {
          user_email: email,
          user_password: password,
          user_name: name,
        });

      // Shows the in-page confirmation component
      cy.contains("Thank you for signing up!").should("be.visible");
      cy.contains("Please check your email to verify your account before logging in.").should("be.visible");
    });

    it("sends verification email and verifies account via link", () => {
      const email = `verify_${Date.now()}@example.com`;

      // To observe and wait for the response from the backend
      //cy.intercept("POST", "**/api/auth/register").as("register");

      // Fill and submit the signup form
      // cy.get("#nameSignUp").type("Testy");
      // cy.get("#emailSignUp").type(email);
      // cy.get("#passwordSignUp").type("Password123!");
      // cy.get('[data-testid="signup-button"]').click();
      cy.request("POST", `${apiBase}/api/auth/register`, {
        user_name: "Testy",
        user_email: email,
        user_password: "Password123!"
      }).its("status").should("eq", 201);

      // Make sure the request returns 201 code
      //cy.wait("@register").its("response.statusCode").should("eq", 201);

      // Grab the token from test-only route
      cy.request(`${apiBase}/api/testing/verification-token?email=${encodeURIComponent(email)}`)
        .its("body.token")
        .then((token: string) => {
          // 1. Hit the backend verify route, don't follow the redirect
          cy.request({
            url: `${apiBase}/api/auth/verify/${encodeURIComponent(token)}`,
            followRedirect: false, //?
          }).then((res) => {
            expect(res.status).to.eq(302);
            expect(res.redirectedToUrl).to.include("/login?verified=true");
          });

          // 2. Simulate user landing on /login after clicking email link
          cy.visit("/login?verified=true");

          cy.contains("Your account has been verified! You can now log in.").should("be.visible");
        });
    });

    it("email verification with an invalid token returns 400 with a clear message", () => {
      const invalid = "definitely-not-a-real-token";
      cy.request({
        url: `${apiBase}/api/auth/verify/${encodeURIComponent(invalid)}`,
        failOnStatusCode: false,
      }).then(({ status, body }) => {
        expect(status).to.eq(400);
        expect(body).to.have.property("message").match(/invalid or expired verification link/i);
      });
    });

    it("shows only the name error when server message mentions 'name'", () => {
      cy.intercept("POST", "**/api/auth/register", {
        statusCode: 400,
        body: { message: "Name must be at least 2 characters" },
      }).as("regNameErr");

      cy.window().then((win) => cy.stub(win, "alert").as("alert"));

      cy.get("#nameSignUp").type("D");
      cy.get("#emailSignUp").type(email);
      cy.get("#passwordSignUp").type(password);
      cy.get('[data-testid="signup-button"]').click();

      cy.wait("@regNameErr");
      cy.get("@alert").should("have.been.calledWith", "Name must be at least 2 characters");

      // Exactly one error message and it's the name one
      cy.get("p.text-red-500").should("have.length", 1).and("contain", "Name");
    });

    it("shows only the email error when server message mentions 'email'", () => {
      cy.intercept("POST", "**/api/auth/register", {
        statusCode: 400,
        body: { message: "Invalid email format" },
      }).as("regEmailErr");

      cy.window().then((win) => cy.stub(win, "alert").as("alert"));

      cy.get("#nameSignUp").type(name);
      cy.get("#emailSignUp").type("not-an-email");
      cy.get("#passwordSignUp").type(password);
      cy.get('[data-testid="signup-button"]').click();

      cy.wait("@regEmailErr");
      cy.get("@alert").should("have.been.calledWith", "Invalid email format");
      cy.get("p.text-red-500").should("have.length", 1).and("contain", "Invalid email");
    });

    it("shows email-only error for disposable domains", () => {
      cy.intercept("POST", "**/api/auth/register", {
        statusCode: 400,
        body: { message: "Disposable email addresses are not allowed." },
      }).as("regDisposable");

      cy.window().then(win => cy.stub(win, "alert").as("alert"));

      cy.get("#nameSignUp").type("Testy");
      cy.get("#emailSignUp").type("fake@mailinator.com"); // disposable domain
      cy.get("#passwordSignUp").type("Password123!");
      cy.get('[data-testid="signup-button"]').click();

      cy.wait("@regDisposable");
      cy.get("@alert").should("have.been.calledWith", "Disposable email addresses are not allowed.");

      // Email field highlighted, others not
      cy.get("p.text-red-500").should("have.length", 1).and("contain", "email");
    });

    it("shows only the password error when server message mentions 'password'", () => {
      cy.intercept("POST", "**/api/auth/register", {
        statusCode: 400,
        body: { message: "Password must include uppercase, lowercase, number and special character" },
      }).as("regPwErr");

      cy.window().then((win) => cy.stub(win, "alert").as("alert"));

      cy.get("#nameSignUp").type(name);
      cy.get("#emailSignUp").type(email);
      cy.get("#passwordSignUp").type("short");
      cy.get('[data-testid="signup-button"]').click();

      cy.wait("@regPwErr");
      cy.get("@alert").should("have.been.calledWith", "Password must include uppercase, lowercase, number and special character");
      cy.get("p.text-red-500").should("have.length", 1).and("contain", "Password");
    });

    it("clears previous inline errors on a successful retry", () => {
      // First attempt: password-specific server error
      cy.intercept("POST", "**/api/auth/register", {
        statusCode: 400,
        body: { message: "Password must include uppercase, lowercase, number and special character" },
      }).as("regPwErr");

      cy.get("#nameSignUp").type("Diarmaid");
      cy.get("#emailSignUp").type(`retry_${Date.now()}@example.com`);
      cy.get("#passwordSignUp").type("short");
      cy.get('[data-testid="signup-button"]').click();
      cy.wait("@regPwErr");
      cy.contains("Password must include uppercase, lowercase, number and special character").should("be.visible");
      cy.get("p.text-red-500").should("have.length", 1);

      // Second attempt: success
      cy.intercept("POST", "**/api/auth/register", {
        statusCode: 201,
        body: { message: "User registered successfully! Check your email to verify your account.", user_id: 1 },
      }).as("regOk");

      cy.get("#passwordSignUp").clear().type("Password123!");
      cy.get('[data-testid="signup-button"]').click();
      cy.wait("@regOk");

      // Errors cleared and confirmation card shown
      cy.get("p.text-red-500").should("have.length", 0);
      cy.contains("Thank you for signing up!").should("be.visible");
    });

    it("Google sign-up succeeds: alerts, sets auth, and navigates to /questions", () => {
      cy.intercept("POST", "**/api/auth/google", {
        statusCode: 200,
        body: { message: "Signed up with Google" },
      }).as("googleOk");

      cy.window().then(win => cy.stub(win, "alert").as("alert"));

      // Wait for the exposed function and call it with a fake token
      cy.window()
        .its("handleGoogleSignUp")
        .should("be.a", "function")
        .then((fn: (t: string) => void) => fn("tok"));

      cy.wait("@googleOk").its("request.body").should("deep.equal", { token: "tok" });
      cy.get("@alert").should("have.been.calledWith", "Signed up with Google!");
      cy.location("pathname").should("eq", "/questions");
    });

    it("Google sign-up: shows 403 message for existing manual account", () => {
      cy.intercept("POST", "**/api/auth/google", {
        statusCode: 403,
        body: { message: "This email is already registered with a password. Please sign in manually" },
      }).as("google403");

      cy.window().then(win => cy.stub(win, "alert").as("alert"));
      cy.window().its("handleGoogleSignUp").should("be.a", "function").then((fn: any) => fn("tok"));

      cy.wait("@google403");
      cy.get("@alert").should("have.been.calledWith",
        "This email is already registered with a password. Please sign in manually"
      );
      cy.location("pathname").should("eq", "/signup"); // still on signup
    });

    it("Google sign-up: shows 401 invalid token message", () => {
      cy.intercept("POST", "**/api/auth/google", {
        statusCode: 401,
        body: { message: "Invalid Google token" },
      }).as("google401");

      cy.window().then(win => cy.stub(win, "alert").as("alert"));
      cy.window().its("handleGoogleSignUp").should("be.a", "function").then((fn: any) => fn("tok"));

      cy.wait("@google401");
      cy.get("@alert").should("have.been.calledWith", "Invalid Google token");
      cy.location("pathname").should("eq", "/signup");
    });

    it("Google sign-up: handles network error with a friendly fallback", () => {
      cy.intercept("POST", "**/api/auth/google", (req) => {
        req.reply({ forceNetworkError: true });
      }).as("googleNetErr");

      cy.window().then(win => cy.stub(win, "alert").as("alert"));
      cy.window().its("handleGoogleSignUp").should("be.a", "function").then((fn: any) => fn("tok"));

      cy.wait("@googleNetErr");
      cy.get("@alert").should((stub: any) => {
        expect(stub).to.have.been.called;
        const msg = stub.getCall(0).args[0] as string;
        // SignUp.tsx uses "Something went wrong. Try again." on Google network error
        expect(msg.toLowerCase()).to.include("something went wrong");
      });
      cy.location("pathname").should("eq", "/signup");
    });

    it("shows a generic alert (no field highlights) when server message is generic", () => {
      cy.intercept("POST", "**/api/auth/register", {
        statusCode: 400,
        body: { message: "Unable to create account. Please check your details and try again. If you signed up with Google, you need to sign in using Google." },
      }).as("regGenericErr");

      cy.window().then((win) => cy.stub(win, "alert").as("alert"));

      cy.get("#nameSignUp").type(name);
      cy.get("#emailSignUp").type(email);
      cy.get("#passwordSignUp").type(password);
      cy.get('[data-testid="signup-button"]').click();

      cy.wait("@regGenericErr");
      cy.get("@alert").should("have.been.calledOnce");
      cy.get("@alert").should((stub: any) => {
        const msg = stub.getCall(0).args[0] as string;
        expect(msg).to.match(/Unable to create account/i);
      });

      // No field-specific error messages (mapping didn't find name/email/password)
      cy.get("p.text-red-500").should("have.length", 0);
    });

    it("handles network error with a friendly fallback alert", () => {
      cy.intercept("POST", "**/api/auth/register", { forceNetworkError: true }).as("regNetErr");
      cy.window().then((win) => cy.stub(win, "alert").as("alert"));

      cy.get("#nameSignUp").type(name);
      cy.get("#emailSignUp").type(email);
      cy.get("#passwordSignUp").type(password);
      cy.get('[data-testid="signup-button"]').click();

      cy.wait("@regNetErr");
      cy.get("@alert").should((stub: any) => {
        expect(stub).to.have.been.called;
        const msg = stub.getCall(0).args[0] as string;
        expect(msg.toLowerCase()).to.include("something went wrong");
      });
    });

    it("navigates to /login when clicking 'Sign in'", () => {
      cy.contains("button", "Sign in").click();
      cy.location("pathname").should("eq", "/login");
    });
  });
});
