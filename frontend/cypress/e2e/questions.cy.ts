// cypress/e2e/questions.cy.ts
/// <reference types="cypress" />

const questionsViewports = [
  { label: "Desktop", size: [1280, 800] },
  { label: "Mobile", size: [375, 667] }
];

questionsViewports.forEach(({ label, size }) => {
  describe(`Questions Page on ${label}`, () => {
    beforeEach(() => {
      // Many apps check auth on load; stub so the app treats user as logged-in.
      cy.intercept("GET", "**/api/account", {
        statusCode: 200,
        body: {
          user_id: "u-123",
          user_email: "test@example.com",
          user_name: "Test User",
        },
      }).as("getAccount");
      cy.viewport(size[0], size[1]);
    });

    const answerFirstFive = () => {
      cy.contains("button", "30s").click();      cy.contains("button", ">").click();
      cy.contains("button", "Male").click();     cy.contains("button", ">").click();
      cy.contains("button", "Friend").click();   cy.contains("button", ">").click();
      cy.contains("button", "Birthday").click(); cy.contains("button", ">").click();
      cy.contains("button", "Creative").click();
      cy.contains("button", "Funny").click();
      cy.get('[data-testid="submit-button"]').should("not.be.disabled");
    };

    it("disables Submit until the first three questions are answered, then enables it", () => {
      cy.visit("/questions");
      cy.wait("@getAccount");

      // Initially disabled
      cy.get('[data-testid="submit-button"]').should("have.class", "bg-gray-300");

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

      // Submit enabled after first five completed
      cy.get('[data-testid="submit-button"]').should("have.class", "bg-[#0a1931]");
      // Counter shows total/16
      cy.get('[data-testid="total"]').should("have.text", "6/16");
    });

    it("keeps Submit disabled if only later questions are answered (must answer the first three)", () => {
      cy.visit("/questions");
      cy.wait("@getAccount");

      // Navigate to Q6 (click '>' five times)
      for (let i = 0; i < 3; i++) {
        cy.contains("button", ">").click();
      }

      // Answer something on that question
      cy.get('[data-testid="answer-button"]').first().click();

      // Submit remains disabled because first five are not all answered
      cy.get('[data-testid="submit-button"]').should("have.class", "bg-gray-300");
    });

    it("respects a question's maxSelections (e.g., Personality max 2)", () => {
      cy.visit("/questions");
      cy.wait("@getAccount");

      // Advance quickly to Personality (question 5)
      cy.contains("button", "30s").click();      cy.contains("button", ">").click();
      cy.contains("button", "Male").click();     cy.contains("button", ">").click();
      cy.contains("button", "Friend").click();   cy.contains("button", ">").click();
      cy.contains("button", "Birthday").click(); cy.contains("button", ">").click();

      // Now on Personality
      cy.contains("button", "Creative").click();
      cy.contains("button", "Funny").click();

      // Third option should be disabled by maxSelections = 2
      cy.contains("button", "Stylish").should("be.disabled");
    });

    it("toggles an answer off when clicked again (counter & submit state update)", () => {
      cy.visit("/questions");
      cy.wait("@getAccount");

      // Start: submit disabled
      cy.get('[data-testid="submit-button"]').should("have.class", "bg-gray-300");

      // Q1: select "30s" then deselect it
      cy.contains("button", "30s").click();
      cy.get('[data-testid="total"]').should("contain.text", "1/16");

      cy.contains("button", "30s").click();
      cy.get('[data-testid="total"]').should("contain.text", "0/16");
      cy.get('[data-testid="submit-button"]').should("have.class", "bg-gray-300");
    });

    it("shows progress increasing after selections (progressbar + aria-valuenow)", () => {
      cy.visit("/questions");
      cy.wait("@getAccount");

      // One selection → 6.25%
      cy.contains("button", "30s").click();

      cy.get('[role="progressbar"]')
        .should(($el) => {
          const now = parseFloat($el.attr("aria-valuenow") || "0");
          expect(now).to.be.closeTo(6.25, 0.1);
        })
        .invoke("attr", "style")
        .should("contain", "width: 6.25%");
    });

    it("previous/next navigation behaves correctly and updates the question text", () => {
      cy.visit("/questions");
      cy.wait("@getAccount");

      // On first question: no "<" button, ">" exists (QuestionBox controls) :contentReference[oaicite:2]{index=2}
      cy.contains("button", "<").should("not.exist");
      cy.contains("button", ">").should("exist").click();

      // Now on Q2
      cy.contains("h1", "What is their gender?").should("be.visible");
      cy.contains("button", "<").click();

      // Back to Q1
      cy.contains("h1", "What age are they?").should("be.visible");
    });

    it("can navigate to a category explicitly (sidebar on desktop, dropdown on mobile)", () => {
      cy.visit("/questions");
      cy.wait("@getAccount");

      if (label === "Desktop") {
        cy.contains("li", "Movies").click(); // desktop sidebar list
      } else {
        // Mobile dropdown: open then pick "Movies"
        cy.contains("button", "Select Category").click();
        cy.contains("ul li", "Movies").click();
      }
      cy.contains("h1", "Are they a fan of these movies or directors?").should("be.visible");
    });

    it("calls scrollIntoView when the visible question changes (Next)", () => {
      cy.visit("/questions");
      cy.wait("@getAccount");

      // Stub scrollIntoView on all elements
      cy.window().then((win) => {
        // @ts-ignore
        cy.stub(win.HTMLElement.prototype, "scrollIntoView").as("scrollTo");
      });

      // Moving to the next question updates selectedCategory -> triggers scrollIntoView
      cy.contains("button", ">").click();

      cy.get("@scrollTo").should("have.been.called");
    });

    it("hides Next (>) on the last question and shows correct heading", () => {
      cy.visit("/questions");
      cy.wait("@getAccount");

      if (label === "Desktop") {
        cy.contains("li", "Passion").click();
      } else {
        cy.contains("button", "Select Category").click();
        cy.contains("ul li", "Passion").click();
      }

      cy.contains("h1", "What do they care most about?").should("be.visible");
      cy.contains("button", ">").should("not.exist"); // isLastQuestion
      cy.contains("button", "<").should("exist");     // can still go back
    });

    it("blocks the global TOTAL_SELECTION_LIMIT (16) with an alert and does not increment", () => {
      cy.visit("/questions");
      cy.wait("@getAccount");

      // Helper: advance to next question
      const next = () => cy.contains("button", ">").click();

      // Seed 16 selections across questions (Q1–Q9)
      answerFirstFive(); next();
      cy.contains("button", "Clothing").click(); cy.contains("button", "Footwear").click(); cy.contains("button", "Hats").click(); next(); // +3 = 9
      cy.contains("button", "Camping").click(); cy.contains("button", "Cycling").click(); cy.contains("button", "Golf").click(); next(); // +3 = 12
      cy.contains("button", "Baking").click(); cy.contains("button", "Cooking").click(); cy.contains("button", "Drawing").click(); next(); // +3 = 15
      cy.contains("button", "Die Hard").click(); // +1 = 16

      cy.get('[data-testid="total"]').should("contain.text", "16/16");

      // 17th selection should trigger alert from Questions.tsx and not increment total :contentReference[oaicite:4]{index=4}
      cy.window().then((win) => cy.stub(win, "alert").as("totalLimitAlert"));
      cy.contains("button", "Christopher Nolan").click(); // attempt 17th on same question

      cy.get("@totalLimitAlert").should(
        "have.been.calledWith",
        "You can only select up to 16 answers total."
      );
      cy.get('[data-testid="total"]').should("contain.text", "16/16");
    });

    it("Edit Answers restores previous answers to Questions (counter reflects total)", () => {
      cy.visit("/questions");
      cy.wait("@getAccount");

      const productIds = ["R1"];
      cy.intercept("POST", "**/api/questions/submit", {
        statusCode: 200,
        body: { productIds },
      }).as("submitOk");

      cy.intercept("POST", "**/api/products/by-ids", [
        {
          id: "77",
          externalId: "R1",
          title: "Restorable Gift",
          priceEur: 12.34,
          imageUrl: "https://example.com/r.jpg",
          link: "https://example.com/r",
          location: "IE",
        },
      ]).as("byIds");

      // Answer 6 total (first 4 singles + 2 personality)
      answerFirstFive(); // makes 6/16
      cy.contains("button", "Submit").click();
      cy.wait("@submitOk");
      cy.wait("@byIds");
      cy.url().should("include", "/products/recommended");

      // Click "Edit Answers" to go back with previousAnswers in state
      cy.contains("button", "Edit Answers").click();

      // Counter shows restored total (6/16)
      cy.get('[data-testid="total"]').should("have.text", "6/16");
    });

    it("Reset clears answers and stored results", () => {
      cy.visit("/questions");
      cy.wait("@getAccount");

      // Seed storage so we can verify it gets cleared - review *******************
      cy.window().then((win) => {
        win.localStorage.setItem("quizAnswers", JSON.stringify({ 1: ["30s"] }));
        win.localStorage.setItem("productIds", JSON.stringify(["X"]));
      });

      // Make one selection to increment the counter
      cy.contains("button", "30s").click();
      cy.get('[data-testid="total"]').should("have.text", "1/16");

      // Confirm and click the desktop reset button (aria-label="reset")
      cy.window().then((win) => cy.stub(win, "confirm").returns(true));
      if(label === "Desktop") {
        cy.get('button[aria-label="reset"]').click();
      }
      if(label === "Mobile") {
        cy.get('button[aria-label="reset-mobile"]').click();
      }

      // Counter back to zero; storage cleared
      cy.get('[data-testid="total"]').should("have.text", "0/16");
      cy.window().then((win) => {
        expect(win.localStorage.getItem("quizAnswers")).to.be.null;
        expect(win.localStorage.getItem("productIds")).to.be.null;
      });
    });

    it("reset from another category returns to the first question", () => {
      cy.visit("/questions");
      cy.wait("@getAccount");

      // Jump somewhere else first
      if (label === "Desktop") {
        cy.contains("li", "Movies").click();
      } else {
        cy.contains("button", "Select Category").click();
        cy.contains("ul li", "Movies").click();
      }
      cy.contains("h1", "Are they a fan of these movies or directors?").should("be.visible");

      // Confirm reset
      cy.window().then((win) => cy.stub(win, "confirm").returns(true));
      if (label === "Desktop") cy.get('button[aria-label="reset"]').click();
      if (label === "Mobile") cy.get('button[aria-label="reset-mobile"]').click();

      // Back to first question
      cy.contains("h1", "What age are they?").should("be.visible");
      cy.get('[data-testid="total"]').should("have.text", "0/16");
    });

    it("opens when clicking the info icon and displays content and closes when x is clicked", () => {
      cy.visit("/questions");
      cy.wait("@getAccount");

      //cy.get('[data-testid="submit-button"]').should('exist');
      if(label === "Desktop") {
        cy.get('button[aria-label="Instructions"]').should('be.visible').click();
      }
      if(label === "Mobile") {
        cy.get('button[aria-label="Instructions-mobile"]').should('be.visible').click();
      }
      //cy.get(infoSelector).should("be.visible").click();
      cy.contains("h2", "How to Use the Questionnaire").should("be.visible");
      cy.contains("li", "Answer the first three").should("exist");

      // Close via × and verify it disappears
      cy.contains("button", "×").should("be.visible").click();
      cy.contains("h2", "How to Use the Questionnaire").should("not.exist");
    });

    it("shows LoadingSpinner while submit is in-flight", () => {
      cy.visit("/questions");
      cy.wait("@getAccount");

      // Delay the submit response so spinner remains visible
      cy.intercept("POST", "**/api/questions/submit", {
        statusCode: 200,
        delay: 1500,
        body: { productIds: ["PX1"] },
      }).as("submitSlow");

      // Also stub by-ids to finish the flow cleanly
      cy.intercept("POST", "**/api/products/by-ids", [
        {
          id: "9",
          externalId: "PX1",
          title: "Any Gift",
          priceEur: 9.99,
          imageUrl: "https://example.com/x.jpg",
          link: "https://example.com/x",
          location: "IE",
        },
      ]).as("byIds");

      answerFirstFive();
      cy.contains("button", "Submit").click();

      // Spinner + message from LoadingSpinner.tsx
      cy.get('[role="status"]').should("be.visible");
      cy.contains("Finding your gift ideas!").should("be.visible");

      cy.wait("@submitSlow");
      // After completion we should leave the page
      cy.url().should("include", "/products/recommended");
    });

    it("successful submit: saves ids+answers, navigates, shows chips and products", () => {
      cy.visit("/questions");
      cy.wait("@getAccount");

      // Mock successful submit returning productIds
      const productIds = ["E1", "E2", "E3"];
      cy.intercept("POST", "**/api/questions/submit", {
        statusCode: 200,
        body: { productIds },
      }).as("submitOk");

      // Mock products fetch on Recommended page
      cy.intercept("POST", "**/api/products/by-ids", (req) => {
        // keep order mapping by externalId
        req.reply([
          {
            id: "1",
            externalId: "E1",
            title: "Great Gift 1",
            priceEur: 19.99,
            imageUrl: "https://example.com/1.jpg",
            link: "https://example.com/1",
            location: "IE",
          },
          {
            id: "2",
            externalId: "E2",
            title: "Great Gift 2",
            priceEur: 29.99,
            imageUrl: "https://example.com/2.jpg",
            link: "https://example.com/2",
            location: "UK",
          },
          {
            id: "3",
            externalId: "E3",
            title: "Great Gift 3",
            priceEur: 39.99,
            imageUrl: "https://example.com/3.jpg",
            link: "https://example.com/3",
            location: "DE",
          },
        ]);
      }).as("byIds");

      // Answer and submit
      answerFirstFive();
      cy.contains("button", "Submit").click();
      cy.wait("@submitOk");

      // Navigated to recommended
      cy.url().should("include", "/products/recommended");
      cy.wait("@byIds");

      // LocalStorage persisted
      cy.window().then((win) => {
        const ids = JSON.parse(win.localStorage.getItem("productIds") || "[]");
        const answers = JSON.parse(win.localStorage.getItem("quizAnswers") || "{}");
        expect(ids).to.deep.equal(productIds);
        // spot-check a couple of answers came through
        const flat = Object.values(answers).flat();
        expect(flat).to.include.members(["30s", "Male", "Friend", "Birthday", "Creative", "Funny"]);
      });

      // “Your Answers” chips visible
      ["30s", "Male", "Friend", "Birthday", "Creative", "Funny"].forEach((chip) => {
        cy.contains("span", chip).should("be.visible");
      });

      // Products rendered (use ProductCard price testid)
      cy.get('[data-testid="product-card-price"]').should("have.length.at.least", 1);
    });

    it("handles submit network error with an alert and no navigation/storage", () => {
      cy.visit("/questions");
      cy.wait("@getAccount");

      // Answer first five to enable Submit
      cy.contains("button", "30s").click();      cy.contains("button", ">").click();
      cy.contains("button", "Male").click();     cy.contains("button", ">").click();
      cy.contains("button", "Friend").click();   cy.contains("button", ">").click();
      cy.contains("button", "Birthday").click(); cy.contains("button", ">").click();
      cy.contains("button", "Creative").click(); cy.contains("button", "Funny").click();

      cy.get('[data-testid="submit-button"]').should("not.be.disabled");

      // Fail the submit POST
      cy.intercept("POST", "**/api/questions/submit", {
        statusCode: 500,
        body: { message: "boom" },
      }).as("submitFail");

      cy.window().then((win) => cy.stub(win, "alert").as("errorAlert"));
      cy.contains("button", "Submit").click();
      cy.wait("@submitFail");

      cy.get("@errorAlert").should(
        "have.been.calledWith",
        "There was an error submitting your answers. Please try again."
      );
      cy.url().should("include", "/questions"); // still on page
      cy.window().then((win) => {
        expect(win.localStorage.getItem("productIds")).to.be.null;
        expect(win.localStorage.getItem("quizAnswers")).to.be.null;
      });
    });
  });
});
