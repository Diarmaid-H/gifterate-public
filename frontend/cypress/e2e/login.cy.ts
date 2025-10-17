/// <reference types="cypress" />

const loginViewports = [
  { label: "Desktop", size: [1280, 800] },
  { label: "Mobile", size: [375, 667] }
];

loginViewports.forEach(({ label, size }) => {
  describe(`Login Page on ${label}`, () => {
    beforeEach(() => {
      cy.viewport(size[0], size[1]);
      cy.visit("/login");
      cy.get("input#email", { timeout: 10000 }).should("exist");
      cy.contains("Welcome Back!", { timeout: 10000 }).should("be.visible");
    });

    it("renders the login form", () => {
      cy.contains("Welcome Back!").should("exist");
      cy.get("input#email").should("exist");
      cy.get("input#password").should("exist");
      cy.contains("Sign In").should("exist");
      cy.contains("Forgot password?").should("exist");
      cy.contains("Sign up").should("exist");
    });

    it("allows user to toggle password visibility", () => {
      cy.get("input#password").type("test123");
      cy.contains("(Show)").click();
      cy.get("input#password").should("have.attr", "type", "text");
      cy.contains("(Hide)").click();
      cy.get("input#password").should("have.attr", "type", "password");
    });

    it("redirects to signup when clicking 'Sign up'", () => {
      cy.contains("Sign up").click();
      cy.url().should("include", "/signup");
    });

    it("shows field errors for invalid credentials", () => {
      cy.intercept("POST", "/api/auth/login", {
        statusCode: 401,
        body: { message: "Email or password is invalid" },
      }).as("invalidLogin");

      cy.get("input#email").type("wrong@example.com");
      cy.get("input#password").type("wrongpassword");
      cy.contains("Sign In").click();

      cy.wait("@invalidLogin");

      cy.contains("Email or password is invalid").should("exist");
    });

    it("successfully logs in with correct credentials", () => {
      cy.intercept("POST", "/api/auth/login", {
        statusCode: 200,
      }).as("validLogin");

      cy.get("input#email").type("test@example.com");
      cy.get("input#password").type("Correctpassword123!");
      cy.contains("Sign In").click();

      cy.wait("@validLogin");
      cy.url().should("include", "/questions");
    });

    it("shows the forgot password form", () => {
      cy.contains("Forgot password").click();
      cy.contains("Enter your email to receive a reset link").should("exist"); // Update with actual form heading if needed
    });

    it("renders the Google sign-in button", () => {
      cy.contains("Sign in with Google").should("exist"); // Add data-testid in LoginForm if needed
    });

    it("logs in successfully with Google and navigates to /questions", () => {
      // App bootstraps with an auth check; make sure login page actually renders
      cy.intercept("GET", "**/api/account", { statusCode: 401 }).as("checkAuth");

      // Stub the Google login endpoint the app calls
      cy.intercept("POST", "**/api/auth/google", {
        statusCode: 200,
        body: { message: "Signed in with Google" },
      }).as("googleLogin");

      cy.visit("/login");
      cy.wait("@checkAuth");

      // Sanity-check that the Google area rendered
      cy.get('[data-testid="google-login-button"]').should("exist"); // from LoginForm

      // Call the app’s real handler with a fake token
      cy.window().then((win: any) => {
        expect(win.handleGoogleLogin, "handleGoogleLogin exposed").to.be.a("function");
        win.handleGoogleLogin("mock-token");
      });

      // Verify request payload and redirect
      cy.wait("@googleLogin")
        .its("request.body")
        .should("deep.equal", { token: "mock-token" });

      cy.url().should("include", "/questions");
    });

    it("shows an error and stays on /login when Google login fails", () => {
      // Make sure the app renders the login page (auth check fails)
      cy.intercept("GET", "**/api/account", { statusCode: 401 }).as("checkAuth");

      // Simulate backend rejecting the Google token
      cy.intercept("POST", "**/api/auth/google", {
        statusCode: 401,
        body: { message: "Invalid Google token" },
      }).as("googleLogin");

      // Visit AFTER intercepts so they capture initial requests
      cy.visit("/login");
      cy.wait("@checkAuth");

      // Sanity: your Google login wrapper is present
      cy.get('[data-testid="google-login-button"]').should("exist");

      // Stub window.alert and trigger the real handler with a bad token
      cy.window().then((win: any) => {
        cy.stub(win, "alert").as("alert");
        expect(win.handleGoogleLogin, "exposed handler").to.be.a("function");
        win.handleGoogleLogin("bad-token");
      });

      // Assert request payload + error handling + no redirect
      cy.wait("@googleLogin")
        .its("request.body")
        .should("deep.equal", { token: "bad-token" });

      cy.get("@alert").should("have.been.calledWith", "Invalid Google token");
      cy.url().should("include", "/login"); // still on login page
    });

    it("handles unexpected server errors gracefully", () => {
      cy.intercept("POST", "/api/auth/login", {
        statusCode: 500,
        body: { message: "Something went wrong" },
      }).as("serverError");

      cy.get("input#email").type("test@example.com");
      cy.get("input#password").type("password123");
      cy.contains("Sign In").click();

      cy.wait("@serverError");

      cy.on("window:alert", (text) => {
        expect(text).to.match(/something went wrong/i);
      });
    });

    it("redirects away when already authenticated", () => {
      cy.intercept("GET", "**/api/account", {
        statusCode: 200,
        body: { user_email: "test@example.com" },
      }).as("checkAuth");

      cy.visit("/login");
      cy.wait("@checkAuth");
      cy.url().should("include", "/questions");
    });

    it("shows the verification banner when ?verified=true", () => {
      cy.intercept("GET", "**/api/account", { statusCode: 401 }).as("checkAuth");

      cy.visit("/login?verified=true");
      cy.wait("@checkAuth");
      cy.contains("Your account has been verified! You can now log in.").should("exist");
    });

    it("sends the correct payload on email/password login", () => {
      cy.intercept("POST", "**/api/auth/login").as("login");

      cy.get("input#email").clear().type("test@example.com");
      cy.get("input#password").clear().type("Correctpassword123!");
      cy.contains("Sign In").click();

      cy.wait("@login").its("request.body").should("deep.equal", {
        user_email: "test@example.com",
        user_password: "Correctpassword123!",
      });
    });

    it("submits the form when pressing Enter", () => {
      cy.intercept("POST", "**/api/auth/login", { statusCode: 200 }).as("loginEnter");

      cy.get("input#email").clear().type("enter@example.com");
      cy.get("input#password").clear().type("Correctpassword123!{enter}");
      cy.wait("@loginEnter");
      cy.url().should("include", "/questions");
    });

    it("alerts unknown server message (no field errors) and stays on /login", () => {
      cy.intercept("POST", "**/api/auth/login", {
        statusCode: 429,
        body: { message: "Too many requests" },
      }).as("throttle");

      cy.window().then((win) => cy.stub(win, "alert").as("alert"));
      cy.get("input#email").clear().type("test@example.com");
      cy.get("input#password").clear().type("Correctpassword123!");
      cy.contains("Sign In").click();

      cy.wait("@throttle");
      cy.get("@alert").should("have.been.calledWith", "Too many requests");
      cy.url().should("include", "/login");
    });

    it("handles network error on email/password login (fallback alert)", () => {
      cy.intercept("POST", "**/api/auth/login", { forceNetworkError: true }).as("netErr");
      cy.window().then((win) => cy.stub(win, "alert").as("alert"));

      cy.get("input#email").clear().type("test@example.com");
      cy.get("input#password").clear().type("Correctpassword123!");
      cy.contains("Sign In").click();

      cy.wait("@netErr");
      cy.get("@alert").should("have.been.calledWith", "Something went wrong, please try again");
      cy.url().should("include", "/login");
    });

    it("shows 403 message for Google when email already has a password", () => {
      cy.intercept("GET", "**/api/account", { statusCode: 401 }).as("checkAuth");
      cy.intercept("POST", "**/api/auth/google", {
        statusCode: 403,
        body: { message: "This email is already registered with a password. Please sign in manually" },
      }).as("google403");

      cy.visit("/login"); cy.wait("@checkAuth");
      cy.window().then(win => cy.stub(win, "alert").as("alert"));
      cy.window().its("handleGoogleLogin").should("be.a", "function").then((fn: any) => fn("tok"));

      cy.wait("@google403");
      cy.get("@alert").should("have.been.calledWith",
        "This email is already registered with a password. Please sign in manually");
      cy.location("pathname").should("eq", "/login");
    });

    it("handles network error on Google login (fallback alert) and stays on /login", () => {
      // Catch auth check first
      cy.intercept("GET", "**/api/account", { statusCode: 401 }).as("checkAuth");
      // Simulate a true network failure (no error.response on client)
      cy.intercept("POST", "**/api/auth/google", (req) => {
        req.reply({ forceNetworkError: true });
      }).as("googleErr");

      cy.visit("/login");
      cy.wait("@checkAuth");

      // Optional sanity: ensure the Google UI is on the page (forces render complete)
      cy.get('[data-testid="google-login-button"]').should("exist");

      cy.window().then((win: any) => cy.stub(win, "alert").as("alert"));
      // Wait until the app exposes the handler, then call it
      cy.window()
        .its("handleGoogleLogin")
        .should("be.a", "function")
        .then((fn: (t: string) => void) => fn("tok"));

      cy.wait("@googleErr");

      // Be tolerant to copy differences
      cy.get("@alert").should((stub: any) => {
        expect(stub).to.have.been.called;
        const msg = stub.getCall(0).args[0] as string;
        expect(msg.toLowerCase()).to.include("something went wrong");
      });

      cy.location("pathname").should("eq", "/login");
    });

    it("clears previous field errors on a successful retry", () => {
      cy.intercept("POST", "**/api/auth/login", {
        statusCode: 401,
        body: { message: "Email or password is invalid" },
      }).as("invalidOnce");

      cy.get("input#email").clear().type("test@example.com");
      cy.get("input#password").clear().type("wrong");
      cy.contains("Sign In").click();
      cy.wait("@invalidOnce");
      cy.contains("Email or password is invalid").should("exist");

      // Subsequent requests succeed
      cy.intercept("POST", "**/api/auth/login", { statusCode: 200 }).as("validRetry");
      cy.get("input#password").clear().type("Correctpassword123!");
      cy.contains("Sign In").click();

      cy.wait("@validRetry");
      cy.url().should("include", "/questions");
    });

  });
});
