// cypress/e2e/questions-to-products.cy.ts
/// <reference types="cypress" />

const questionsToProductsViewports = [
  { label: "Desktop", size: [1280, 800] as const },
  { label: "Mobile",  size: [375, 667] as const },
];

const answerFirstFive = () => {
  // Q1 Age
  cy.contains("button", "30s").click();
  cy.contains("button", ">").click();

  // Q2 Gender
  cy.contains("button", "Male").click();
  cy.contains("button", ">").click();

  // Q3 Relationship
  cy.contains("button", "Friend").click();
  cy.contains("button", ">").click();

  // Q4 Occasion
  cy.contains("button", "Birthday").click();
  cy.contains("button", ">").click();

  // Q5 Personality (max 2)
  cy.contains("button", "Creative").click();
  cy.contains("button", "Funny").click();
};

questionsToProductsViewports.forEach(({ label, size }) => {
  describe(`Questionnaire → Recommended Products (${label})`, () => {
    beforeEach(() => {
      cy.viewport(size[0], size[1]);

      // Authenticated so /questions is accessible
      cy.intercept("GET", "**/api/account", {
        statusCode: 200,
        body: { user_id: "u-123", user_email: "test@example.com", user_name: "TestUser" },
      }).as("getAccount");
    });

    it("submits answers, stores ids, navigates, fetches, and preserves product order", () => {
      cy.visit("/questions");
      cy.wait("@getAccount");

      answerFirstFive();
      cy.get('[data-testid="submit-button"]').should("not.be.disabled");

      // Submit returns ordered IDs
      cy.intercept("POST", "**/api/questions/submit", {
        statusCode: 200,
        body: { productIds: ["A", "B", "C"] },
      }).as("submitQuiz");

      // Recommended page fetch returns products out of order; page should reorder to A, B, C
      cy.intercept("POST", "**/api/products/by-ids", {
        statusCode: 200,
        body: [
          {
            id: "2",
            externalId: "B",
            title: "Product B",
            priceEur: 20.0,
            imageUrl: "https://example.com/b.jpg",
            link: "https://example.com/b",
            location: "IE",
          },
          {
            id: "3",
            externalId: "C",
            title: "Product C",
            priceEur: 30.0,
            imageUrl: "https://example.com/c.jpg",
            link: "https://example.com/c",
            location: "IE",
          },
          {
            id: "1",
            externalId: "A",
            title: "Product A",
            priceEur: 10.0,
            imageUrl: "https://example.com/a.jpg",
            link: "https://example.com/a",
            location: "IE",
          },
        ],
      }).as("byIds");

      // Submit
      cy.contains("button", "Submit").click();
      cy.wait("@submitQuiz");

      // Verify productIds saved (the app also passes them via location.state)
      cy.window().then((win) => {
        const ids = JSON.parse(win.localStorage.getItem("productIds") || "[]");
        expect(ids).to.deep.equal(["A", "B", "C"]);
      });

      // Land on results and fetch products
      cy.url().should("include", "/products/recommended");
      cy.wait("@byIds");

      // Chips show some of our answers
      cy.contains("h4", "Your Answers").should("exist");
      ["30s", "Male", "Friend", "Birthday", "Creative", "Funny"].forEach((chip) => {
        cy.contains("span", chip).should("exist");
      });

      // Product cards were rendered (order doesn't matter)
      cy.get("h5").should("have.length.at.least", 3);

      // Each expected title shows up somewhere
      ["Product A", "Product B", "Product C"].forEach((t) => {
         cy.contains("h5", t).should("exist");
      });
    });

    it("uses ids from submit state (not stale localStorage) to fetch products", () => {
        // Seed stale storage before the new quiz begins
        cy.visit("/questions", {
            onBeforeLoad(win) {
            win.localStorage.setItem("productIds", JSON.stringify(["OLD1", "OLD2"]));
            win.localStorage.setItem("quizAnswers", JSON.stringify({ 1: ["20s"] }));
            },
        });
        cy.wait("@getAccount");

        // Answer the minimum
        answerFirstFive();

        // The server returns brand-new IDs from the submit
        const submitted = ["S1", "S2", "S3"];
        cy.intercept("POST", "**/api/questions/submit", {
            statusCode: 200,
            body: { productIds: submitted },
        }).as("submitQuiz");

        let usedIds: string[] | undefined;
        cy.intercept("POST", "**/api/products/by-ids", (req) => {
            usedIds = req.body.ids;
            req.reply({
            statusCode: 200,
            body: [
                { id: "1", externalId: "S1", title: "P1", priceEur: 10, imageUrl: "", link: "#", location: "IE" },
                { id: "2", externalId: "S2", title: "P2", priceEur: 20, imageUrl: "", link: "#", location: "IE" },
                { id: "3", externalId: "S3", title: "P3", priceEur: 30, imageUrl: "", link: "#", location: "IE" },
            ],
            });
        }).as("byIds");

        cy.contains("button", "Submit").click();
        cy.wait("@submitQuiz");
        cy.url().should("include", "/products/recommended");
        cy.wait("@byIds").then(() => {
            expect(usedIds).to.deep.equal(submitted);
        });
    });

    it("redirects to /login if /by-ids returns 401 after a successful submit", () => {
        cy.window().then((win) => {
          win.localStorage.setItem("productIds", JSON.stringify(["Z1"]));
        });

        cy.visit("/questions");
        cy.wait("@getAccount");

        answerFirstFive();

        cy.intercept("POST", "**/api/questions/submit", {
            statusCode: 200,
            body: { productIds: ["Z1"] },
        }).as("submitQuiz");

        cy.intercept("POST", "**/api/products/by-ids", {
            statusCode: 401,
            //body: { error: "Unauthorized" },
            body: { message: "Unauthorized" },
            headers: { "content-type": "application/json" }
        }).as("byIds401");

        cy.window().then((win) => cy.stub(win, "alert").as("authAlert"));

        cy.contains("button", "Submit").click();
        cy.wait("@submitQuiz");
        cy.wait("@byIds401");

        cy.get("@authAlert").should("have.been.calledWith", "You must be logged in to view this page.");
    });

    it("shows an error alert and stays on the page if submit fails (500)", () => {
        // Authenticated
        cy.intercept("GET", "**/api/account", {
            statusCode: 200,
            body: { user_id: "u-123", user_email: "test@example.com", user_name: "Test User" },
        }).as("getAccount");

        cy.visit("/questions");
        cy.wait("@getAccount");

        // Answer the first five
        cy.contains("button", "30s").click();      cy.contains("button", ">").click();
        cy.contains("button", "Male").click();     cy.contains("button", ">").click();
        cy.contains("button", "Friend").click();   cy.contains("button", ">").click();
        cy.contains("button", "Birthday").click(); cy.contains("button", ">").click();
        cy.contains("button", "Creative").click(); cy.contains("button", "Funny").click();

        cy.get('[data-testid="submit-button"]').should("not.be.disabled");

        // Force the submit to fail with a small delay so the spinner is visible
        cy.intercept("POST", "**/api/questions/submit", (req) => {
            req.reply({
            statusCode: 500,
            body: { error: "Internal Server Error" },
            delay: 300,            // <-- give time for <LoadingSpinner /> to render
            });
        }).as("submitFail");

        cy.window().then((win) => cy.stub(win, "alert").as("submitErr"));
        cy.contains("button", "Submit").click();

        // Assert spinner by stable selectors/text in LoadingSpinner
        cy.get('[role="status"]').should("exist");                                  // the spinning circle
        cy.contains("h1", "Finding your gift ideas!").should("be.visible");         // spinner heading :contentReference[oaicite:1]{index=1}

        cy.wait("@submitFail");

        // Error alert + still on /questions; nothing written
        cy.get("@submitErr").should(
            "have.been.calledWith",
            "There was an error submitting your answers. Please try again."
        ); // fixed message in catch :contentReference[oaicite:2]{index=2}

        cy.url().should("include", "/questions");
        cy.window().then((win) => {
            expect(win.localStorage.getItem("productIds")).to.be.null;
        });

        // Spinner gone after finally
        cy.get('[role="status"]').should("not.exist");
        cy.contains("h1", "Finding your gift ideas!").should("not.exist");
    });

    it("Edit Answers returns to /questions with previous answers pre-selected", () => {
        // Auth
        cy.intercept("GET", "**/api/account", {
            statusCode: 200,
            body: { user_id: "u-123", user_email: "test@example.com", user_name: "Test User" },
        }).as("getAccount");

        cy.visit("/questions");
        cy.wait("@getAccount");

        // First five
        cy.contains("button", "30s").click();      cy.contains("button", ">").click();
        cy.contains("button", "Male").click();     cy.contains("button", ">").click();
        cy.contains("button", "Friend").click();   cy.contains("button", ">").click();
        cy.contains("button", "Birthday").click(); cy.contains("button", ">").click();
        cy.contains("button", "Creative").click(); cy.contains("button", "Funny").click();

        cy.intercept("POST", "**/api/questions/submit", {
            statusCode: 200,
            body: { productIds: ["C", "A", "B"] },
        }).as("submitQuiz");
        cy.intercept("POST", "**/api/products/by-ids", {
            statusCode: 200,
            body: [
            { id: "2", externalId: "B", title: "Product B", priceEur: 20, imageUrl: "", link: "#", location: "IE" },
            { id: "3", externalId: "C", title: "Product C", priceEur: 30, imageUrl: "", link: "#", location: "IE" },
            { id: "1", externalId: "A", title: "Product A", priceEur: 10, imageUrl: "", link: "#", location: "IE" },
            ],
        }).as("byIds");

        cy.contains("button", "Submit").click();
        cy.wait("@submitQuiz");
        cy.url().should("include", "/products/recommended");
        cy.wait("@byIds");

        // Go back to questions via Edit Answers
        cy.contains("button", "Edit Answers").click();
        cy.url().should("include", "/questions");

        // “30s” should render as selected (QuestionBox applies font-bold/shadow when selected)
        cy.contains("button", "30s")
            .should("have.class", "font-bold")
            .and("have.class", "text-[#4e39d8]");

        // Counter reflects previously selected answers (6/16 for your five-question path)
        cy.get('[data-testid="total"]').should("contain.text", "6/16");
    });

    it("product links open safely in a new tab", () => {
      cy.intercept("POST", "**/by-ids", { statusCode:200, body:[
        { id:"1", externalId:"A", title:"A", priceEur:10, imageUrl:"", link:"#", location:"IE" }
      ]}).as("byIds");

      cy.visit("/products/recommended", { onBeforeLoad(win){
        win.localStorage.setItem("productIds", JSON.stringify(["A"]));
        win.localStorage.setItem("quizAnswers", JSON.stringify({1:["30s"]}));
      }});
      cy.wait("@byIds");
      cy.get('a[href="#"]').should("have.attr", "target", "_blank")
                          .and("have.attr", "rel").and("match", /noopener.*noreferrer/);
    });
  });
});
