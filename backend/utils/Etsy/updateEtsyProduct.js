import { logUpdatedProduct } from "./logEtsyProduct.js";
import logger from "../../utils/logger.js";
import { getCurrencyRates } from "../getCurrencyRates.js";

export async function updateEtsyProduct(product, changes) {
  try {
    logger.info(`Updating product ${product.title} (${product.externalId}) with changes: ${JSON.stringify(changes)}`);

    // If price changed, recalculate priceUsd and priceEur
    if (changes.price) {
      const currency = "USD";
      const rates = await getCurrencyRates(currency);

      if (!rates?.USD || !rates?.EUR) {
        logger.warn(`Missing currency rates for ${currency}. Skipping currency updates.`);
      } else {
        changes.priceUsd = changes.price * rates.USD;
        changes.priceEur = changes.price * rates.EUR;
      }
    }

    await product.update(changes);
    await logUpdatedProduct(product, changes);

    logger.info(`Successfully updated: ${product.title} (${product.externalId})`);
    console.log(`Successfully updated: ${product.title} (${product.externalId})`);
  } catch (error) {
    logger.error(`Failed to update product ${product.externalId}: ${error.message}`);
    console.log(`Failed to update product ${product.externalId}: ${error.message}`);
    throw error;
  }
}

