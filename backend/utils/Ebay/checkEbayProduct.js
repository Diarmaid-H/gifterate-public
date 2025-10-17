import { getItemFromEbay } from "./getItemFromEbay.js";
import he from "he";
import { getCurrencyRates } from "../getCurrencyRates.js";
import logger from "../logger.js";
import { getUpdatedEbayProductPrice } from "./getUpdatedEbayProductPrice.js";

export async function checkEbayProduct(product) {
try {
    const item = await getItemFromEbay(product.externalId);

    if (!item) {
        return { exists: false };
    }

    // Check listing status
    const status = item.status || "";

    if (["ENDED", "WITHDRAWN", "EXPIRED"].includes(status)) {
      return { exists: false };
    }

    // Delete if not in stock/unavailable
    const availability = item.estimatedAvailabilities?.[0]?.estimatedAvailabilityStatus;
    if (availability && availability !== "IN_STOCK") {
      return { exists: false };
    }

    const changes = {};

    // Decode and compare title
    if (item.title) {
        const decodedTitle = he.decode(item.title);
        if (decodedTitle !== product.title) {
            changes.title = decodedTitle;
        }
    }

    const priceChanges = await getUpdatedEbayProductPrice(item, product.price);
    Object.assign(changes, priceChanges);

    // Compare image
    const apiImageUrl = item.image?.imageUrl?.replace('s-l225', 's-l1600');
    if (apiImageUrl && apiImageUrl !== product.imageUrl) {
        changes.imageUrl = apiImageUrl;
    }

    // Compare location
    const apiLocation = item.itemLocation?.country || item.itemLocation?.postalCode || null;
    if (apiLocation && apiLocation !== product.location) {
        changes.location = apiLocation;
    }

    return {
        exists: true,
        changes,
    };
} catch (error) {
    if (error.response && error.response.status === 404) {
        // Listing really doesn’t exist
        logger.warn(`Listing ${product.externalId} not found (404)`);
        return { exists: false };
    }

    // Other errors (network, rate limit, etc.)
    logger.error(`Error fetching item ${product.externalId}: ${error.message}`);
    throw error; // Let the caller handle it
  }
}
