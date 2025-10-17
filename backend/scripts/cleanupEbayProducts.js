import { getDb } from "../models/index.js";
import { checkEbayProduct } from "../utils/Ebay/checkEbayProduct.js";
import { updateEbayProduct } from "../utils/Ebay/updateEbayProduct.js";
import { deleteEbayProduct } from "../utils/Ebay/deleteEbayProduct.js";
import logger from "../utils/logger.js";
import { Op } from "sequelize";

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

async function cleanupEbayProducts() {
  const { Product } = await getDb();

  const ebayProducts = await Product.findAll({
    where: { 
      source: "ebay", 
      [Op.or]: [
        { lastCheckedAt: { [Op.lt]: oneHourAgo } }, // older than 1 hour
        { lastCheckedAt: null },                    // never checked
      ],
    },
    order: [["lastCheckedAt", "ASC"]],
    limit: 20, // process 20 at a time
  });

  logger.info(`Checking ${ebayProducts.length} eBay products for updates or deletions...`);

  let consecutiveRateLimits = 0;
  let consecutiveOtherErrors = 0;
  const MAX_CONSECUTIVE_RATE_LIMITS = 5;
  const MAX_CONSECUTIVE_OTHER_ERRORS = 5;

  for (const product of ebayProducts) {
    try {
      const result = await checkEbayProduct(product);

      if (!result.exists) {
        await deleteEbayProduct(product);
        continue;
      } else if (Object.keys(result.changes).length > 0) {
        await updateEbayProduct(product, result.changes);
      }

      // Update lastCheckedAt timestamp
      await product.update({ lastCheckedAt: new Date() });
      consecutiveRateLimits = 0; // Reset on success
      consecutiveOtherErrors = 0;

      await delay(110);
    } catch (error) {
      if (error.response && error.response.status === 429) {
        consecutiveRateLimits++;
        const backoffTime = Math.min(60000, 5000 * consecutiveRateLimits); // Up to 60s
        logger.warn(`Rate limit hit! Backing off for ${backoffTime / 1000}s...`);
        await delay(backoffTime);

        // Optionally, stop after too many consecutive rate limits
        if (consecutiveRateLimits >= 5) {
          logger.error("Too many rate limits. Stopping script.");
          break; // Exit loop early
        }

      } else {
        // Handle other API errors
        consecutiveOtherErrors++;
        const backoffTime = Math.min(60000, 3000 * consecutiveOtherErrors); // Backoff up to 60s
        logger.warn(`API error: ${error.message}. Backing off for ${backoffTime / 1000}s (attempt ${consecutiveOtherErrors}/${MAX_CONSECUTIVE_OTHER_ERRORS})...`);
        await delay(backoffTime);

        if (consecutiveOtherErrors >= MAX_CONSECUTIVE_OTHER_ERRORS) {
          logger.error("Too many consecutive non-rate-limit errors. Stopping script.");
          break; // Exit loop
        }
      }
    }
  }

  logger.info("eBay cleanup completed.");
}

cleanupEbayProducts()
  .then(() => process.exit(0))
  .catch((err) => {
    logger.error(`Fatal error: ${err.message}`);
    process.exit(1);
  });
