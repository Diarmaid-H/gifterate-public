import { getCurrencyRates } from "../getCurrencyRates.js";

/**
 * Checks if the API price is different from the stored price and calculates converted prices.
 * 
 * @param {Object} item - The eBay API item object.
 * @param {number} currentPrice - The price currently stored in the database.
 * @returns {Object} - An object containing any price changes.
 */
export async function getUpdatedEbayProductPrice(item, currentPrice) {
    const changes = {};
    const rawValue = item?.price?.value;
    const apiPrice = parseFloat(rawValue);
    const apiCurrency = item?.price?.currency || "GBP";

    if (rawValue == null || isNaN(apiPrice)) {
        return changes; // Return empty object if price is missing or invalid
    }

    if (apiCurrency === "GBP") {
        const rates = await getCurrencyRates("GBP");

        if (rates?.USD && rates?.EUR) {
            if (apiPrice !== currentPrice) {
                changes.price = parseFloat(apiPrice.toFixed(2));
            }
            changes.priceUsd = parseFloat((apiPrice * rates.USD).toFixed(2));
            changes.priceEur = parseFloat((apiPrice * rates.EUR).toFixed(2));
        }

        return changes;
    } else {
        const rates = await getCurrencyRates(apiCurrency); // Get rates for seller currency
        if (!rates?.GBP) {
            return changes; // Missing rates, skip update
        }

        const priceInGbp = apiPrice * rates.GBP;
        // Fetch GBP rates again for USD/EUR conversion
        const gbpRates = await getCurrencyRates("GBP");

        if (gbpRates?.USD && gbpRates?.EUR) {
            if (priceInGbp !== currentPrice) {
                changes.price = parseFloat(priceInGbp.toFixed(2));
            }
            changes.priceUsd = parseFloat((priceInGbp * gbpRates.USD).toFixed(2));
            changes.priceEur = parseFloat((priceInGbp * gbpRates.EUR).toFixed(2));
        }
    }

    return changes;
}
