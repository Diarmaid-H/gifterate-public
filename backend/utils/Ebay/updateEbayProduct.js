import { logUpdatedProduct } from "./logEbayProduct.js";
import logger from "../../utils/logger.js";

export async function updateEbayProduct(product, changes) {
  try {
    logger.info(`Updating eBay product ${product.title} (${product.externalId}) with changes: ${JSON.stringify(changes)}`);

    await product.update(changes);
    await logUpdatedProduct(product, changes);

    logger.info(`Successfully updated: ${product.title} (${product.externalId})`);
  } catch (error) {
    logger.error(`Failed to update eBay product ${product.externalId}: ${error.message}`);
    throw error;
  }
}
