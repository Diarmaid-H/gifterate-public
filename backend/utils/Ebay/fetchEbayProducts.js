// This file is used when importing batches of products from ebay.

import axios from "axios";
import { getEbayAppToken } from "./getEbayAccessToken.js";
import logger from "../logger.js";

export async function fetchEbayProducts({ query, limit, minPrice, maxPrice, currency, deliveryCountry }) {
  const token = await getEbayAppToken();
  if(!token) {
    logger.error("Failed to get OAuth Token in fetchEbayProducts");
    return [];
  }

  try {
    const response = await axios.get("https://api.ebay.com/buy/browse/v1/item_summary/search", {
      params: {
        q: query,
        limit,
        filter: [
          'conditionIds:{1000}', // New items only
          `price:[${minPrice}..${maxPrice}]`, // Min price
          `priceCurrency:${currency}`,                        
          'sellerAccountTypes:{BUSINESS}', // Business sellers only
          `deliveryCountry:${deliveryCountry}`
        ].join(','),
        fieldGroups: 'PRODUCT', // ??
      },
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'X-EBAY-C-MARKETPLACE-ID': 'EBAY_GB',
        'X-EBAY-C-ENDUSERCTX': 'contextualLocation=IE',
        'Accept-Language': 'en-IE'
      }
    });

    const items = response.data.itemSummaries || [];

    // OPTIONAL: Filter out sellers with quantity < 2 (only if `estimatedAvailableQuantity` is available)
    const filtered = items.filter(item => {
    const title = item.title?.toLowerCase() || "";
    const excluded = [
        "used", "refurbished", "damaged", "erotic", "sexy",
        "porn", "sex", "penis", "naked", "nude"
    ].some(badWord => title.includes(badWord));

    const quantity = item.estimatedAvailableQuantity || 20;

    return !excluded && quantity >= 2;
    });

   return filtered;

  } catch (error) {
    logger.error("Error fetching from Browse API:", error.response?.data || error.message);
    return [];
  }
}