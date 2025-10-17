// cypress/e2e/questions-to-products.cy.ts
/// <reference types="cypress" />

const recommendedProductsViewports = [
  { label: "Desktop", size: [1280, 800] as const },
  { label: "Mobile",  size: [375, 667] as const },
];

recommendedProductsViewports.forEach(({ label, size }) => {
  describe(`Recommended Products (${label})`, () => {
    beforeEach(() => {
      cy.viewport(size[0], size[1]);

      // Authenticated so /questions is accessible
      cy.intercept("GET", "**/api/account", {
        statusCode: 200,
        body: { user_id: "u-123", user_email: "test@example.com", user_name: "TestUser" },
      }).as("getAccount");
    });

    it("handles 500 from /by-ids gracefully (logs error, no cards, stays on page)", () => {
        // Fail /by-ids with 500
        cy.intercept("POST", "**/api/products/by-ids", {
            statusCode: 500,
            body: { message: "server exploded" },
        }).as("byIdsFail");

        // Seed localStorage for the *app origin* and visit
        cy.visit("/products/recommended", {
            onBeforeLoad(win) {
                win.localStorage.setItem("productIds", JSON.stringify(["A", "B", "C"]));
                win.localStorage.setItem(
                    "quizAnswers",
                    JSON.stringify({ 1: ["30s"], 2: ["Male"], 3: ["Friend"], 4: ["Birthday"], 5: ["Creative"] })
                );
            },
        });

        // Attach the spy on the *app window* console
        cy.window().then((win) => cy.spy(win.console, "error").as("consoleError"));

        cy.wait("@getAccount");
        cy.wait("@byIdsFail");

        // Page didn't crash; chips still render
        cy.contains("h4", "Your Answers").should("exist");
        ["30s", "Male", "Friend", "Birthday", "Creative"].forEach((chip) =>
            cy.contains("span", chip).should("exist")
        );

        // No product cards rendered
        cy.get("h5").should("have.length", 0);

        // Logged the error in catch()
        cy.get("@consoleError").should("have.been.calledWithMatch", /Failed to fetch recommended products/i);
    });

    it("handles network error from /by-ids gracefully", () => {
        // Force a network error on the fetch
        cy.intercept("POST", "**/api/products/by-ids", (req) => {
            req.reply({ forceNetworkError: true });
        }).as("byIdsNetErr");

        // Visit and seed storage for the *app origin*
        cy.visit("/products/recommended", {
            onBeforeLoad(win) {
                win.localStorage.setItem("productIds", JSON.stringify(["A", "B"]));
                win.localStorage.setItem("quizAnswers", JSON.stringify({ 1: ["30s"] }));
            },
        });

        // Spy on the *app window* console
        cy.window().then((win) => cy.spy(win.console, "error").as("consoleError"));

        cy.wait("@getAccount");
        cy.wait("@byIdsNetErr"); // StrictMode may cause multiple; we only need one failure

        // Page didn't crash; "Your Answers" should render from localStorage
        cy.contains("h4", "Your Answers").should("exist");
        cy.contains("span", "30s").should("exist");

        // No product cards rendered on error
        cy.get("h5").should("have.length", 0);

        // Logged an error (message text can vary with forceNetworkError, so don't overfit)
        cy.get("@consoleError").should("have.been.called");
    });

    it("does not fetch when there are no productIds (no state, empty localStorage)", () => {
        // Count matched requests
        let byIdsCalls = 0;
        cy.intercept("POST", "**/api/products/by-ids", () => {
            byIdsCalls++;
        }).as("byIds");

        // Auth
        cy.intercept("GET", "**/api/account", {
            statusCode: 200,
            body: { user_id: "u-123", user_email: "test@example.com", user_name: "Test User" },
        }).as("getAccount");

        // Visit and wipe storage BEFORE the app code runs
        cy.visit("/products/recommended", {
            onBeforeLoad(win) {
            win.localStorage.clear(); // ensures no lingering productIds/quizAnswers
            },
        });

        cy.wait("@getAccount");

        // No cards and no network call
        cy.get("h5").should("have.length", 0);
        cy.then(() => expect(byIdsCalls).to.eq(0));
    });

    it("renders an empty grid when /by-ids returns []", () => {
        cy.window().then((win) => {
            win.localStorage.setItem("productIds", JSON.stringify(["X", "Y"]));
            win.localStorage.setItem("quizAnswers", JSON.stringify({ 1: ["30s"] }));
        });

        cy.intercept("POST", "**/api/products/by-ids", {
            statusCode: 200,
            body: [],
        }).as("byIdsEmpty");

        cy.visit("/products/recommended");
        cy.wait("@getAccount");
        cy.wait("@byIdsEmpty");

        cy.contains("h4", "Your Answers").should("exist");
        cy.get("h5").should("have.length", 0);
        cy.contains("Product data provided by eBay and Etsy.").should("exist");
    });

    // Alerts when /by-ids returns an empty array (no products at all)
    it("alerts when no products are returned (empty array)", () => {
        cy.intercept("GET", "**/api/account", {
            statusCode: 200,
            body: { user_id: "u-123", user_email: "test@example.com", user_name: "Test User" },
        }).as("getAccount");

        // Return an empty list; small delay so the spy attaches before resolve
        cy.intercept("POST", "**/api/products/by-ids", (req) => {
            req.reply({ statusCode: 200, body: [], delay: 150 });
        }).as("byIdsEmpty");

        // Seed storage for the *app origin* before load
        cy.visit("/products/recommended", {
            onBeforeLoad(win) {
            win.localStorage.setItem("productIds", JSON.stringify(["A", "B"]));
            win.localStorage.setItem("quizAnswers", JSON.stringify({ 1: ["30s"] }));
            },
        });

        // Spy after visit (on the real app window)
        cy.window().then((win) => cy.stub(win, "alert").as("noProductsAlert"));

        cy.wait("@getAccount");
        cy.wait("@byIdsEmpty");

        // Alert fired (allow >=1 in case StrictMode re-runs)
        cy.get("@noProductsAlert").should("have.been.calledWithMatch", /No products were found/i);

        // No cards rendered
        cy.get("h5").should("have.length", 0);
    });

    // Alerts when /by-ids returns products that don't match requested externalIds
    it("alerts when fetched products don't match requested IDs (empty after reordering)", () => {
        cy.intercept("GET", "**/api/account", {
            statusCode: 200,
            body: { user_id: "u-123", user_email: "test@example.com", user_name: "Test User" },
        }).as("getAccount");

        // app asked for ["A","B"]; backend returns X/Y (no matches) → ordered length 0 → alert
        cy.intercept("POST", "**/api/products/by-ids", (req) => {
            req.reply({
            statusCode: 200,
            delay: 150,
            body: [
                { id: "1", externalId: "X", title: "Product X", priceEur: 10, imageUrl: "", link: "#", location: "IE" },
                { id: "2", externalId: "Y", title: "Product Y", priceEur: 20, imageUrl: "", link: "#", location: "IE" },
            ],
            });
        }).as("byIdsNoMatch");

        cy.visit("/products/recommended", {
            onBeforeLoad(win) {
                win.localStorage.setItem("productIds", JSON.stringify(["A", "B"]));
                win.localStorage.setItem("quizAnswers", JSON.stringify({ 1: ["30s"] }));
            },
        });

        cy.window().then((win) => cy.stub(win, "alert").as("noProductsAlert"));

        cy.wait("@getAccount");
        cy.wait("@byIdsNoMatch");

        cy.get("@noProductsAlert").should("have.been.calledWithMatch", /No products were found/i);
        cy.get("h5").should("have.length", 0);
    });

    it("loads using productIds from localStorage when route state is missing", () => {
        cy.window().then((win) => {
            win.localStorage.setItem("productIds", JSON.stringify(["A", "B", "C"]));
            win.localStorage.setItem("quizAnswers", JSON.stringify({ 1: ["30s"], 2: ["Male"] }));
        });

        cy.intercept("POST", "**/api/products/by-ids", {
            statusCode: 200,
            body: [
                { id: "1", externalId: "A", title: "Product A", priceEur: 10, imageUrl: "", link: "#", location: "IE" },
                { id: "2", externalId: "B", title: "Product B", priceEur: 20, imageUrl: "", link: "#", location: "IE" },
                { id: "3", externalId: "C", title: "Product C", priceEur: 30, imageUrl: "", link: "#", location: "IE" },
            ],
        }).as("byIds");

        cy.visit("/products/recommended");
        cy.wait("@getAccount");
        cy.wait("@byIds");

        // Cards rendered (order doesn’t matter)
        ["Product A", "Product B", "Product C"].forEach((t) => cy.contains("h5", t).should("exist"));
    });

    it("works when quizAnswers are missing (no chips, cards still render)", () => {
        cy.intercept("GET", "**/api/account", { statusCode:200, body:{ user_id:"u" }});
        cy.intercept("POST", "**/api/products/by-ids", {
            statusCode:200,
            body:[{ id:"1", externalId:"A", title:"A", priceEur:10, imageUrl:"", link:"#", location:"IE" }],
        }).as("byIds");

        cy.visit("/products/recommended", {
            onBeforeLoad(win) {
            win.localStorage.removeItem("quizAnswers");
            win.localStorage.setItem("productIds", JSON.stringify(["A"]));
            },
        });

        cy.wait("@byIds");
        cy.contains("h4","Your Answers").should("exist");
        cy.get("span").should("have.length", 0); // no chips
        cy.contains("h5","A").should("exist");
    });

    it("does not refetch on page change and scrolls to top on pagination", () => {
        const ids = Array.from({ length: 70 }, (_, i) => String(i + 1));
        const products = ids.map(n => ({
            id: `id-${n}`, externalId: n, title: `P ${n}`,
            priceEur: 10, imageUrl: "", link: "#", location: "IE"
        }));

        cy.intercept("GET", "**/api/account", {
            statusCode: 200, body: { user_id: "u" }
        });

        // Single intercept that replies with products (don’t manually count)
        cy.intercept("POST", "**/api/products/by-ids", req => {
            req.reply({ statusCode: 200, body: products });
        }).as("byIds");

        cy.visit("/products/recommended", {
            onBeforeLoad(win) {
            cy.stub(win, "scrollTo").as("scrollTo");
                win.localStorage.setItem("productIds", JSON.stringify(ids));
                win.localStorage.setItem("quizAnswers", JSON.stringify({ 1: ["30s"] }));
            },
        });

        // Let initial fetch(es) settle (could be 1 or 2 under StrictMode)
        cy.wait("@byIds");
        cy.get<unknown[]>("@byIds.all").then((alls) => {
            const baseline = alls.length;

            // Isolate scrolls triggered by pagination only
            cy.get("@scrollTo").then((stub: any) => stub.resetHistory());

            // Go to next page
            cy.contains("button", ">").click();

            // Verify scroll on pagination
            cy.get("@scrollTo").should("have.been.calledWith", 0, 100);

            // Assert no extra fetch beyond the baseline
            cy.get("@byIds.all").should("have.length", baseline);
        });
    });

    it("paginates 32 per page, and disables Prev/Next correctly", () => {
        // Build 70 products out-of-order; page doesn’t care about order here
        const ids = Array.from({ length: 70 }, (_, i) => String(i + 1));
        const products = ids.map((ext) => ({
            id: `id-${ext}`,
            externalId: ext,
            title: `Product ${ext}`,
            priceEur: 10 + Number(ext),
            imageUrl: "",
            link: "#",
            location: "IE",
        }));

        cy.intercept("POST", "**/api/products/by-ids", {
            statusCode: 200,
            body: products,
        }).as("byIds70");

        cy.visit("/products/recommended", {
            onBeforeLoad(win) {
                win.localStorage.setItem("productIds", JSON.stringify(ids));
                win.localStorage.setItem("quizAnswers", JSON.stringify({ 1: ["30s"], 2: ["Male"] }));
            },
        });

        cy.wait("@getAccount");
        cy.wait("@byIds70");

        // First page has up to 32 cards
        cy.get("h5").should("have.length.lte", 32);

        // Prev disabled on first page, Next enabled
        cy.contains("button", "<").should("not.exist");
        cy.contains("button", ">").should("not.be.disabled");

        // Navigate to page 2
        cy.contains("button", ">").click();
        cy.get("h5").should("have.length.lte", 32);
        cy.contains("button","<").should("exist");

        // Navigate to last page
        cy.contains("button", ">").click(); // "3"
        cy.get("h5").should("have.length.lte", 32);
        cy.contains("button", ">").should("not.exist");
    });

    it('shows "Price unavailable" when priceEur is null', () => {
        cy.intercept("GET", "**/api/account", {
            statusCode: 200,
            body: { user_id: "u-123", user_email: "test@example.com", user_name: "Test User" },
        }).as("getAccount");

        cy.intercept("POST", "**/api/products/by-ids", {
            statusCode: 200,
            body: [
            { id: "1", externalId: "A", title: "Product A", priceEur: null, imageUrl: "", link: "#", location: "IE" },
            { id: "2", externalId: "B", title: "Product B", priceEur: 12.3, imageUrl: "", link: "#", location: "IE" },
            ],
        }).as("byIds");

        cy.visit("/products/recommended", {
            onBeforeLoad(win) {
            win.localStorage.setItem("productIds", JSON.stringify(["A", "B"]));
            win.localStorage.setItem("quizAnswers", JSON.stringify({ 1: ["30s"] }));
            },
        });

        cy.wait("@getAccount");
        cy.wait("@byIds");

        cy.contains("h5", "Product A").should("exist");
        cy.contains(/Price unavailable/i).should("exist");      // A shows fallback
        cy.get('[data-testid="product-card-price"]').contains("12.30");
    });

    it("Start Over: cancel keeps you on the page and preserves productIds", () => {
        cy.window().then((win) => {
            win.localStorage.setItem("productIds", JSON.stringify(["A"]));
            win.localStorage.setItem("quizAnswers", JSON.stringify({ 1: ["30s"] }));
        });

        cy.intercept("POST", "**/api/products/by-ids", {
            statusCode: 200,
            body: [{ id: "1", externalId: "A", title: "Product A", priceEur: 10, imageUrl: "", link: "#", location: "IE" }],
        }).as("byIds");

        cy.visit("/products/recommended");
        cy.wait("@getAccount");
        cy.wait("@byIds");

        cy.window().then((win) => cy.stub(win, "confirm").returns(false));
        cy.contains("button", "Start Over").click();

        cy.url().should("include", "/products/recommended");
        cy.window().then((win) => {
            expect(JSON.parse(win.localStorage.getItem("productIds") || "[]")).to.deep.equal(["A"]);
        });
    });

    it("Start Over: confirm clears productIds and navigates back to /questions", () => {
        cy.window().then((win) => {
            win.localStorage.setItem("productIds", JSON.stringify(["A"]));
            win.localStorage.setItem("quizAnswers", JSON.stringify({ 1: ["30s"] }));
        });

        cy.intercept("POST", "**/api/products/by-ids", {
            statusCode: 200,
            body: [{ id: "1", externalId: "A", title: "Product A", priceEur: 10, imageUrl: "", link: "#", location: "IE" }],
        }).as("byIds");

        cy.visit("/products/recommended");
        cy.wait("@getAccount");
        cy.wait("@byIds");

        cy.window().then((win) => cy.stub(win, "confirm").returns(true));
        cy.contains("button", "Start Over").click();

        cy.url().should("include", "/questions");
        cy.window().then((win) => {
            expect(win.localStorage.getItem("productIds")).to.be.null;
        });
    });
  });
});
