/// <reference types="cypress" />

const viewports = [
  { label: "Desktop", size: [1280, 800] },
  { label: "Mobile", size: [375, 667] }, // iPhone 6/7/8
];

viewports.forEach(({ label, size }) => {
  describe(`Homepage tests on ${label}`, () => {
    beforeEach(() => {
      cy.viewport(size[0], size[1]);
      cy.visit("/");
    });

    it("displays the hero section with typed text and main heading", () => {
      cy.contains("Gift buying made easy").should("exist");
      cy.contains("What to buy for").should("exist");
    });

    it("has a working Find Gifts button in Hero", () => {
      cy.get('[data-testid="hero-find-gifts"]').click();
      cy.url().should("match", /\/(login|questions)$/);
    });

    it("shows the info section with key message", () => {
      cy.visit("/"); // Go back to homepage after previous test navigates away
      cy.contains("We can help").should("exist");
      cy.contains("quick and easy questionnaire").should("exist");
    });

    it("has a working Find Gifts button in Info", () => {
      cy.get('[data-testid="info-find-gifts"]').click();
      cy.url().should("match", /\/(login|questions)$/);
    });

    it("shows How It Works steps", () => {
      cy.visit("/");
      cy.contains("Here's how it works").should("exist");
      cy.contains("Step 1").should("exist");
      cy.contains("Step 2").should("exist");
      cy.contains("Step 3").should("exist");
    });

    it("displays product examples if API is available", () => {
      cy.intercept("GET", "/api/products/featured", {
        fixture: "sampleProducts.json", // Optional: You can use real data or a test fixture
      }).as("getFeatured");

      cy.visit("/");
      cy.wait("@getFeatured");
      cy.contains("Here's a few examples").should("exist");
    });

    it("displays the HomeCTA section with call to action text", () => {
      cy.contains("Ready to find the perfect gift?").should("exist");
      cy.contains("Start your journey with Gifterate today").should("exist");
    });

    it("has a working Start Finding Gifts button in HomeCTA", () => {
      cy.contains("Start Finding Gifts")
        .last() // Assumes this is the final "Find Gifts" on the page
        .click();

      cy.url().should("match", /\/(login|questions)$/);
    });

    it("all homepage sections are reachable via scroll", () => {
      cy.visit("/");

      cy.contains("We can help").scrollIntoView().should("be.visible");
      cy.contains("Here's a few examples").scrollIntoView().should("be.visible");
      cy.contains("Here's how it works").scrollIntoView().should("be.visible");
      cy.contains("Start your journey with Gifterate today")
        .scrollIntoView()
        .should("be.visible");
    });
    
  });
});