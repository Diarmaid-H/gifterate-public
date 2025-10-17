import axios from 'axios';
import dotenv from 'dotenv';
import logger from './logger.js';
dotenv.config();

const supportedCurrencies = ['USD', 'EUR', 'GBP', 'CAD', 'CNY', 'AUD']; // add more if needed

export let cache = {};
export let lastFetched = {};

export function resetCacheForTests() {
  cache = {};
  lastFetched = {};
}

export async function getCurrencyRates(baseCurrency) {
  const now = Date.now();
  const tenMinutes = 10 * 60 * 1000;

  // If we've already fetched this base in last 10 min, return cached
  if (cache[baseCurrency] && (now - lastFetched[baseCurrency] < tenMinutes)) {
    return cache[baseCurrency];
  }

  try {
    const response = await axios.get(
      `https://api.freecurrencyapi.com/v1/latest?apikey=${process.env.FREECURRENCYAPI_KEY}&base_currency=${baseCurrency}`
    );

    cache[baseCurrency] = response.data.data;
    lastFetched[baseCurrency] = now;
    return cache[baseCurrency];
  } catch (error) {
    logger.error(`Failed to fetch rates for ${baseCurrency}:`, error.message);
    return null;
  }
}
