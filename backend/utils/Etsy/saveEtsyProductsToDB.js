// utils/saveEtsyProductsToDB.js

import logger from "../logger.js";
import { getDb } from "../../models/index.js";
import { getCurrencyRates } from "../getCurrencyRates.js";

export async function saveEtsyProductsToDB(items) {
  const { Product } = await getDb();

  for (const item of items) {
    try {
      const externalId = item.listing_id?.toString();
      const source = "etsy";
      const title = item.title;
      const subtitle = item.description?.slice(0, 150) || "";
      const link = item.url;
    //   const imageUrl = item.Images?.[0]?.url_fullxfull || null;
    //   const imageUrl = item.image_url || null;
    //   const imageUrl = item.Images?.[0]?.url_fullxfull
    //   const location = item.Shop?.shop_location || null;
      const imageUrl = item.image || null;
      const location = item.location || null;
      const category = item.taxonomy_path?.[0] || null;
      const subcategory = item.taxonomy_path?.[1] || null;
      const brand = item.Shop?.shop_name || null;
      const tags = item.tags || [];
      const description = item.description || '';
      const currency = item.price?.currency_code || 'USD';
      const rawPrice = parseFloat(item.price?.amount) || null;
      const price = rawPrice ? rawPrice / 100 : null;

      // Required field check
      if (!externalId || !title || !imageUrl || !price || !link) {
        logger.warn(`⚠️ Missing required fields for Etsy product ${externalId}`);
        continue;
      }

      // Currency conversion
      const rates = await getCurrencyRates(currency);
      if (!rates?.USD || !rates?.EUR) {
        logger.warn(`⚠️ Missing currency rates for ${currency}`);
        continue;
      }

      const priceUsd = price * rates.USD;
      const priceEur = price * rates.EUR;

      // Optional enrichments
      const gender = null;
      const hasChildren = null;
      const age = null;
      const quantity = null;
      const affiliateLink = link;

      await Product.upsert({
        externalId,
        source,
        title,
        subtitle,
        brand,
        gender,
        age,
        hasChildren,
        price,
        quantity,
        link,
        affiliateLink,
        imageUrl,
        category,
        subcategory,
        location,
        tags,
        description,
        available: false,
        isOutdated: false,
        priceUsd,
        priceEur,
      });

      logger.info(`Saved Etsy product: ${externalId}`);

    } catch (error) {
      logger.error(`❌ Error saving Etsy product: ${error.message}`);
    }
  }
}
