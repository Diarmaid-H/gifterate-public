// This script is used to begin the process of importing batches of products from ebay.

import { fetchEbayProducts } from "../utils/fetchEbayProducts.js";
import { saveEbayProductsToDB } from "../utils/saveEbayProductsToDB.js";
import { getDb } from "../models/index.js";
import logger from "../utils/logger.js";

await getDb();

const keywords = "flower vase";
const limit = 50;

logger.info(`Fetching ${limit} products using Browse API for: "${keywords}"...`);

const products = await fetchEbayProducts({ query: keywords, limit });

logger.info(`Fetched ${products.length} items. Saving to DB...`);

await saveEbayProductsToDB(products);

logger.info("Done importing sample products.");
process.exit();
