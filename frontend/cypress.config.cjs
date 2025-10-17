const codeCoverageTask = require('@cypress/code-coverage/task');
const dotenv = require("dotenv");

dotenv.config(); // loads .env into process.env

/** @type {import('cypress').Configuration} */
module.exports = {
  e2e: {
    baseUrl: process.env.CYPRESS_BASE_URL || "http://localhost:5173", // Used with cy.visit to set the base url
    env: {
      CYPRESS_E2E: true,
    },
    setupNodeEvents(on, config) {
      // Use APP_ENV (or NODE_ENV fallback) to decide backend
      const appEnv = process.env.APP_ENV || "development";

      if (appEnv === "staging") {
        config.env.API_BASE_URL = process.env.VITE_API_BASE_URL 
          || "https://gifterate-api-staging.onrender.com"; 
      } else if (appEnv === "production") {
        throw new Error("Refusing to run Cypress tests against production!");
      } else {
        config.env.API_BASE_URL = "http://localhost:5000";
      }

      console.log("Cypress using API_BASE_URL:", config.env.API_BASE_URL);

      // Add code coverage task
      codeCoverageTask(on, config);

      // Add other event listeners here if needed
      return config;
    },
    supportFile: "cypress/support/e2e.ts", // or .ts if you use TS
  },
};