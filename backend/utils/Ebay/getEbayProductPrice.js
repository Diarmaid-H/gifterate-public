// This file is used to ensure the correct prices are added to the product based on whichever currency is being used.

import { getCurrencyRates } from "../getCurrencyRates.js";
import logger from "../logger.js";

/**
 * Converts the price to USD and EUR.
 *
 * @param {number} price - The original price value.
 * @param {string} currency - The currency code of the original price.
 * @param {string} externalId - The external ID (used for logging).
 * @returns {Object|null} - { priceUsd, priceEur } or null if conversion fails.
 */
export async function getEbayProductPrice(price, currency, externalId = "") {
  if (!price || !currency) {
    logger.warn(`Missing price or currency for product ${externalId}`);
    return null;
  }

  const rates = await getCurrencyRates(currency);
  if (!rates || !rates.USD || !rates.EUR) {
    logger.warn(
      `Missing conversion rates for ${currency}. Skipping product ${externalId}`
    );
    return null;
  }

  let priceUsd, priceEur;

  if (currency === "GBP") {
    const rates = await getCurrencyRates("GBP");
    if (!rates?.USD || !rates?.EUR) {
      logger.warn(`Missing GBP conversion rates. Skipping product ${externalId}`);
      return null;
    }
    priceUsd = parseFloat((price * rates.USD).toFixed(2));
    priceEur = parseFloat((price * rates.EUR).toFixed(2));

  } else if (currency === "EUR") {
    priceEur = parseFloat(price.toFixed(2));
    const rates = await getCurrencyRates("EUR");
    if (!rates?.USD) {
      logger.warn(`Missing EUR->USD rate. Skipping product ${externalId}`);
      return null;
    }
    priceUsd = parseFloat((price * rates.USD).toFixed(2));

  } else if (currency === "USD") {
    priceUsd = parseFloat(price.toFixed(2));
    const rates = await getCurrencyRates("USD");
    if (!rates?.EUR) {
      logger.warn(`Missing USD->EUR rate. Skipping product ${externalId}`);
      return null;
    }
    priceEur = parseFloat((price * rates.EUR).toFixed(2));

  } else {
    const rates = await getCurrencyRates(currency);
    if (!rates?.USD || !rates?.EUR) {
      logger.warn(
        `Missing conversion rates for ${currency}. Skipping product ${externalId}`
      );
      return null;
    }
    priceUsd = parseFloat((price * rates.USD).toFixed(2));
    priceEur = parseFloat((price * rates.EUR).toFixed(2));
  }

  return { priceUsd, priceEur };
}
