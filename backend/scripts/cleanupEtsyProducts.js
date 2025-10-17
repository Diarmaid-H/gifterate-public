import { getDb } from "../models/index.js";
import { checkEtsyProduct } from "../utils/Etsy/checkEtsyProduct.js";
import { updateEtsyProduct } from "../utils/Etsy/updateEtsyProduct.js";
import { deleteEtsyProduct } from "../utils/Etsy/deleteEtsyProduct.js";
import logger from "../utils/logger.js";
import { Op } from "sequelize";

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

async function cleanupEtsyProducts() {
  const { Product } = await getDb();
  const etsyProducts = await Product.findAll({
    where: { 
      source: "etsy", 
      [Op.or]: [
              { lastCheckedAt: { [Op.lt]: oneHourAgo } }, // older than 1 hour
              { lastCheckedAt: null },                    // never checked
            ], 
    },
    order: [["lastCheckedAt", "ASC"]],
    limit: 20,
  });

  logger.info(`Checking ${etsyProducts.length} Etsy products...`);
  console.log(`Checking ${etsyProducts.length} Etsy products...`);

  let consecutiveRateLimits = 0;
  let consecutiveOtherErrors = 0;
  const MAX_CONSECUTIVE_RATE_LIMITS = 5;
  const MAX_CONSECUTIVE_OTHER_ERRORS = 5;

  for (const product of etsyProducts) {
    try {
      const result = await checkEtsyProduct(product);

      if (!result.exists) {
        await deleteEtsyProduct(product);
        continue;
      } else if (Object.keys(result.changes).length > 0) {
           await updateEtsyProduct(product, result.changes);
      }

      await product.update({ lastCheckedAt: new Date() });

      // Reset error counters on success
      consecutiveRateLimits = 0;
      consecutiveOtherErrors = 0;

      await delay(110);
    } catch (error) {
        if (error.response && error.response.status === 429) {
          // Handle rate limit
          consecutiveRateLimits++;
          const backoffTime = Math.min(60000, 5000 * consecutiveRateLimits); // Backoff up to 60s
          logger.warn(`Etsy rate limit hit! Backing off for ${backoffTime / 1000}s (attempt ${consecutiveRateLimits}/${MAX_CONSECUTIVE_RATE_LIMITS})...`);
          await delay(backoffTime);

          if (consecutiveRateLimits >= MAX_CONSECUTIVE_RATE_LIMITS) {
            logger.error("Too many consecutive Etsy rate limits. Stopping script.");
            break; // Exit loop
          }
        } else {
          // Handle other API errors
          consecutiveOtherErrors++;
          const backoffTime = Math.min(60000, 3000 * consecutiveOtherErrors); // Backoff up to 60s
          logger.warn(`Etsy API error: ${error.message}. Backing off for ${backoffTime / 1000}s (attempt ${consecutiveOtherErrors}/${MAX_CONSECUTIVE_OTHER_ERRORS})...`);
          await delay(backoffTime);

          if (consecutiveOtherErrors >= MAX_CONSECUTIVE_OTHER_ERRORS) {
            logger.error("Too many consecutive non-rate-limit errors on Etsy. Stopping script.");
            break; // Exit loop
          }
        }
    }
  }

  logger.info("Etsy cleanup completed.");
}

cleanupEtsyProducts()
  .then(() => process.exit(0))
  .catch((err) => {
    logger.error(`Fatal error: ${err.message}`);
    process.exit(1);
  });
