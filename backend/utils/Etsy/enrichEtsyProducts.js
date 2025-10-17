// utils/Etsy/enrichEtsyProducts.js
import axios from "axios";
import logger from "../logger.js";

export async function enrichEtsyProducts(products) {
  const ids = products.map(p => p.listing_id).join(",");

  try {
    const res = await axios.get("https://openapi.etsy.com/v3/application/listings/batch", {
        headers: { "x-api-key": process.env.ETSY_API_KEY },
        params: { listing_ids: ids, includes: "images,shop" },
    });

    const details = res.data.results;

    logger.info(`Batch API returned ${details.length} enriched results`);
    //console.log("Enriched keys:", Object.keys(details[0] || {}));

    const enriched = products.map(p => {
        const d = details.find(d => d.listing_id === p.listing_id);

        const image = d?.images?.[0]?.url_fullxfull || null;
        const location = d?.shop?.shipping_from_country_iso || null;
        //console.log("Image: ", image, " Location: ", location);

        if (!image || !location) {
            logger.warn(`Missing image or location for ${p.listing_id}`);
            return null;
        }

        return { ...p, image, location };

    }).filter(Boolean);

    logger.info(`Successfully enriched ${enriched.length} products`);
    return enriched;

  } catch (err) {
    logger.error(`Failed to enrich Etsy products: ${err.message}`);
    return [];
  }
}


//******************************************************************************************************* */

// //This file is needed to retrieve the product image and location as the first api call cannot return this data
// //But making requests by using the individual product ids will return this data.

// // utils/Etsy/enrichEtsyProducts.js
// import axios from "axios";
// import logger from "../logger.js";

// export async function enrichEtsyProducts(products) {
//   const enriched = [];

//   for (const product of products) {
//     try {
//       const listingId = product.listing_id;
//       const shopId = product.shop_id;

//       // 1. Fetch image
//       const imageRes = await axios.get(
//         `https://openapi.etsy.com/v3/application/listings/${listingId}/images`,
//         {
//           headers: {
//             "x-api-key": process.env.ETSY_API_KEY,
//           },
//         }
//       );

//       const firstImage = imageRes.data?.results?.[0]?.url_fullxfull || null;

//       // 2. Fetch shop info
//       const shopRes = await axios.get(
//         `https://openapi.etsy.com/v3/application/shops/${shopId}`,
//         {
//           headers: {
//             "x-api-key": process.env.ETSY_API_KEY,
//           },
//         }
//       );

//       const location =
//         shopRes.data?.shop_location?.country_name || shopRes.data?.country_name || null;

//       if (!firstImage || !location) {
//         logger.warn(`Missing image or location for listing ${listingId}`);
//         continue;
//       }

//       // Add enriched info to product
//       enriched.push({
//         ...product,
//         image: firstImage,
//         location,
//       });
//     } catch (err) {
//       logger.warn(
//         `❌ Failed to enrich listing ${product.listing_id}: ${err.response?.data?.error || err.message}`
//       );
//     }
//   }

//   return enriched;
// }

//******************************************************************************************* */


// // utils/Etsy/enrichEtsyProducts.js
// import axios from "axios";
// import logger from "../logger.js";

// export async function enrichEtsyProducts(products) {
//   const enriched = [];

//   for (const product of products) {
//     try {
//       const response = await axios.get(
//         `https://openapi.etsy.com/v3/application/listings/${product.listing_id}`,
//         {
//           headers: {
//             "x-api-key": process.env.ETSY_API_KEY,
//           },
//           params: {
//             includes: "Images,Shop",
//           },
//         }
//       );

//       const data = response.data;

//       const firstImage = data.Images?.[0]?.url_fullxfull || null;
//       const location = data.Shop?.shop_location || null;

//       if (!firstImage || !location) {
//         logger.warn(`Missing image or location for listing ${product.listing_id}`);
//         continue;
//       }

//       enriched.push({
//         ...product,
//         image: firstImage,
//         location,
//       });
//     } catch (err) {
//       logger.warn(`Failed to enrich listing ${product.listing_id}: ${err.message}`);
//     }
//   }

//   return enriched;
// }
