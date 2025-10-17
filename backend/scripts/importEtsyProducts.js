// scripts/importEtsyProducts.js

import dotenv from "dotenv";
dotenv.config();

import { fetchEtsyProducts } from "../utils/Etsy/fetchEtsyProducts.js";
import { enrichEtsyProducts } from "../utils/Etsy/enrichEtsyProducts.js";
import { saveEtsyProductsToDB } from "../utils/Etsy/saveEtsyProductsToDB.js";
import { getDb } from "../models/index.js";
import logger from "../utils/logger.js";

await getDb();

const keywords = "lord of the rings poster";
const limit = 40;

logger.info(`Fetching ${limit} Etsy products for: "${keywords}"...`);
const rawProducts = await fetchEtsyProducts({ query: keywords, limit });

logger.info("Raw products: ", rawProducts);

logger.info(`Enriching ${rawProducts.length} products with images and shop data...`);
const enrichedProducts = await enrichEtsyProducts(rawProducts);

logger.info(`Fetched ${enrichedProducts.length} items. Saving to DB...`);
await saveEtsyProductsToDB(enrichedProducts);

logger.info("Done importing Etsy products.");
process.exit();
