import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    isolate: true,
    fileParallelism: false,
    sequence: {
      shuffle: false,
      concurrent: false,
    },
    globals: true,  // Allows Jest-like global functions (e.g., expect)
    setupFiles: ['./vitest.setup.js'],
    include: ["__tests__/**/*.test.js"],
    environment: "node",  // Ensures Node.js environment for backend testing
    threads: false,
    coverage: {
        provider: 'v8', // or 'istanbul' if you prefer
        reporter: ['text', 'html'], // Optional: see results in terminal + HTML file
        reportsDirectory: './coverage', // default folder
        exclude: [
          "vitest.config.js", 
          "migrations/**", 
          "scripts/**", // Need to test both for updating ebay and etsy products
          "server.js",
          "utils/logger.js", 
          "utils/Pinecone/pineconeDeleteOne.js",
          "utils/Helpers/buildGiftIdeaEmbeddingInput.js",
          "utils/Helpers/testTokens.js",
          "utils/Etsy/fetchEtsyProducts.js",
          "utils/Etsy/generateAndUpsertEtsyEmbeddings.js",
          "utils/Etsy/saveEtsyProductsToDB.js",
          "utils/Ebay/fetchEbayProducts.js",
          "utils/Ebay/saveEbayProductsToDB.js",
          "routes/testRoutes.js",
          "__tests__/utils/testUserUtils.js",
          "schemas/authSchemas.js",
          "bootstrap.js",
          "test.bootstrap.js",

        ],
      },
  },

  // This preserves all comments (needed for `istanbul ignore` to work)
  // esbuild: {
  //   legalComments: "none"
  // }
});
