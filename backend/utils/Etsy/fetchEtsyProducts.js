import axios from "axios";
import logger from "../logger.js";
import dotenv from "dotenv";

dotenv.config();

const ETSY_API_KEY = process.env.ETSY_API_KEY;

export async function fetchEtsyProducts({ query, limit, minPrice, maxPrice, currency, deliveryCountry }) {
  try {
    const response = await axios.get("https://openapi.etsy.com/v3/application/listings/active", {
      params: {
        keywords: query,
        limit,
        sort_on: "score",
        min_price: minPrice,
        max_price: maxPrice, 
        shop_location: deliveryCountry
      },
      headers: {
        "x-api-key": ETSY_API_KEY,
      },
    });

    const listings = response.data.results || [];

    logger.info(`Received ${listings.length} results from Etsy`);

    const perDay = response.headers.get('X-Limit-Per-Day');
    const leftToday = response.headers.get('X-Remaining-Today');
    logger.info(`API daily usage: ${perDay}`);
    logger.info(`API daily usage left: ${leftToday}`);

    return listings;

  } catch (error) {
    const message = error.response?.data?.error || error.message || "Unknown error";
    logger.error("Error fetching from Etsy API:", message);
    return [];
  }
}
