// This file is used to save the products from the eBay api call to the database.

import { getCurrencyRates } from '../getCurrencyRates.js';
import logger from '../logger.js';
import { getDb } from "../../models/index.js";
import { getEbayProductPrice } from './getEbayProductPrice.js';
import { inferGender } from './inferGender.js';

// const inferGender = (text = '') => {
//   if (/\b(women|female|ladies|woman|lady|girl|girls|daughter|mother)\b/i.test(text)) return 'Female';
//   if (/\b(men|male|gentlemen|boys|man|boy|father)\b/i.test(text)) return 'Male';
//   return null;
// };

export async function saveEbayProductsToDB(items) {

  const { Product } = await getDb();
  // console.log("Actual Product.upsert:", Product.upsert);

  for (const item of items) {
    try {
      const externalId = item.itemId;
      const source = 'ebay';
      const title = item.title || null;
      const link = item.itemWebUrl;
      const imageUrl = item.image?.imageUrl?.replace('s-l225', 's-l1600') || item.additionalImages?.[0]?.imageUrl?.replace('s-l225', 's-l1600') || null;
      const location = item.itemLocation?.country || item.itemLocation?.postalCode || null;
      const quantity = null;
      const category = item.category || null;
      const description = item.description || '';
      const tags = category ? [category] : [];
      const sellerAccountType = item.seller?.accountType || null;

      const currency = item.price?.currency || 'USD';
      const price = parseFloat(item.price?.value) || null;

      const converted = await getEbayProductPrice(price, currency, externalId);
      if (!converted) continue;

      const gender = inferGender(`${title}`);

      // console.log("DEBUG product:", item);

      // if (!externalId) logger.warn("Missing: externalId");
      // if (!title) logger.warn("Missing: title");
      // if (!imageUrl) logger.warn("Missing: image");
      // if (!price) logger.warn("Missing: price");
      // if (!link) logger.warn("Missing: link");

      if (!externalId || !title || !imageUrl || !price || !link) {
        logger.warn(`Skipping product with missing required fields: ${externalId} - saveEbayProductsToDB`);
        continue;
      }

      //console.log("Calling upsert for:", externalId);
      //throw new Error("Reached upsert call");

      await Product.upsert({
        externalId,
        source,
        title,
        gender,
        price,
        quantity,
        link,
        affiliateLink: link,
        imageUrl,
        category,
        location,
        tags,
        description,
        available: false,
        isOutdated: false,
        sellerAccountType,
        priceEur: converted.priceEur,
        priceUsd: converted.priceUsd,
      });

    } catch (error) {
      logger.error(`Error saving product: ${error.message}`);
    }
  }
}