import express from "express";
import { PineconeDeleteOne } from "../utils/Pinecone/pineconeDeleteOne.js";
import authMiddleware from "../middleware/authMiddleware.js";
import logger from "../utils/logger.js";
import adminMiddleware from "../middleware/adminMiddleware.js";
import { getDb } from "../models/index.js";
import { fetchEbayProducts } from "../utils/Ebay/fetchEbayProducts.js";
import { saveEbayProductsToDB } from "../utils/Ebay/saveEbayProductsToDB.js"
import { fetchEtsyProducts } from "../utils/Etsy/fetchEtsyProducts.js";
import { enrichEtsyProducts } from "../utils/Etsy/enrichEtsyProducts.js";
import { saveEtsyProductsToDB } from "../utils/Etsy/saveEtsyProductsToDB.js";
import { enrichEbayProducts } from "../utils/Ebay/enrichEbayProducts.js";
import { generateAndUpsertEtsyEmbeddings } from "../utils/Etsy/generateAndUpsertEtsyEmbeddings.js";

const router = express.Router();

router.get('/all', authMiddleware, adminMiddleware, async (req, res) => { // Make admin only
    try {
        const { Product } = await getDb();
        const products = await Product.findAll({ 
          // where: { available: true },
          order: [['createdAt', 'DESC']],
          limit: 200,
        });

        logger.info(`Admin Successfully queried all products from ip=${req.ip}`);
        res.json(products);
    } catch (error) {
        logger.error(`Error fetching all products from ip=${req.ip} Error=${error.message}`);
        res.status(500).json({ error: 'Failed to fetch products' });
    }
});

router.get("/featured", async (req, res) => {
  try {
    const featuredIds = [
      'f27bc29d-e8ef-4968-94bc-dcffe0541d07', //copper can
      '8af7dbfb-9065-434c-8510-c2c8cdb1d064', //orla kiely coat
      '3f34e947-a429-44a5-95ce-42ebac5cf05a', //Gin cocktail making set
      'b03df9fe-3a5d-4277-9332-66322ab641de', //Panasonic headphones
      'ceb60220-7c34-4517-bb73-9b0940ff9363', //Mens Armani watch
      '0c1c3049-853d-41c0-adf5-f13c64b1e9c4', //Echo dot
      'cc367e83-294e-4604-a085-191e84ee5b18', //Personalised coasters
      '6277d1b3-b0ad-42c7-9417-84ccbdffb38e', //Colourful houses print
      '23b856d2-3296-48bf-8557-47fb6b1e3b7a', //Table Lamp swirl
      'eba20c6c-4735-4caf-a690-50a4521be4db', //Berghaus mens jacket
      '9fff1fab-bdb3-456c-a0c9-e1862a977eae', //Rituals Candle
      '6211f53f-246a-4d3b-8084-f39a0421ab22', //Pure Mulberry Silk Dream Set
      '98de27ea-cde0-4d66-9b22-ef3908c300dc', //Levi's Jeans
      'd0de2811-9956-41ca-9668-607fb00d6841', //Mason Mixing Bowl
      'c7a7ac33-6d30-4236-b96c-357d4a4a1f53', //Picnic Cooler Bags
      '4587fabc-15f4-4ead-a9cf-02ed0d8f7db0', //Anime Paint By Numbers
      '54e19dbf-0769-4904-b2a1-e2e47aa1c33f', //Rainbow Crochet Top
      '99e18056-4074-4481-807a-b1de303512e1', //Gardening Bag
      '7b22fae7-4aa6-48c0-b6e6-d4bd682d20c8', //Harry Potter Playing Cards
      'fdb25f80-3531-42c4-a59f-89dbe6b33e77', //Polaroid camera
      '14b98c2f-abb1-4763-b25e-c0791be7ad2a', //Custom Birthstone Necklace
      'd1e629fa-ccb8-43e6-b77b-be7c892d4a78', //Projector
      '2b7272d7-7d9e-4e7b-b3c3-30b906bcbbab', //Hairdryer
      'e5188595-e00f-401a-a21d-9e377a1de633', //Organic Gift Set
      'c9bf7ddf-6c96-4b4e-b4a5-a77b16f7c0fa', //Murder Mystery Detective
      'cf1ac76c-6d90-4e04-8ea7-0ccc2418b870', //Organic Tote Bag
      'e0cb2f7a-73f0-4171-a5e3-99b51a1640a6', //Monopoly Yellowstone 
      '3bd8f157-23e5-40b1-a93b-bff050261cb2', //Birthstone Bracelet
    ];

    const shuffled = featuredIds.sort(() => 0.5 - Math.random());
    const selectedIds = shuffled.slice(0, 6);

    const { Product } = await getDb();
    const products = await Product.findAll({
      where: { id: selectedIds, available: true }
    });

    logger.info(`Successfully queried featured products from ip=${req.ip}`);
    res.json(products);
  } catch (error) {
    logger.error(`Error fetching featured products from ip=${req.ip} Error= ${error.message}`);
    res.status(500).json({ error: "Failed to load featured products" });
  }
});

router.post("/by-ids", authMiddleware, async (req, res) => {
  try {
    const { ids } = req.body;
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      logger.warn(`Failed to fetch recommended products by ids for user_id=${req.user.user_id} ip=${req.ip}.`)
      return res.status(400).json({ error: "Invalid or missing product IDs" });
    }

    const { Product } = await getDb();
    const products = await Product.findAll({
      where: { externalId: ids, available: true },
      // order: [['createdAt', 'DESC']],
    });

    // Increment listedCount for each product
    await Promise.all(
      products.map(product =>
        product.increment('listedCount', { by: 1 })
      )
    );

    logger.info(`Returned product list for user_id=${req.user.user_id} ip=${req.ip}`);
    res.json(products);
  } catch (error) {
    logger.error(`Error fetching products by IDs for user_id=${req.user.user_id} ip=${req.ip} Error= ${error.message}`);
    res.status(500).json({ error: "We had a server issue getting the products for you, please try again." });
  }
});

// Not needed for testing
/* v8 ignore start */
router.post("/import", authMiddleware, adminMiddleware, async (req, res) => {
  const { source, query, limit, minPrice, maxPrice, currency, deliveryCountry } = req.body;

  try {
    let products = [];
    if (source === "ebay") {
      products = await fetchEbayProducts({ query, limit, minPrice, maxPrice, currency, deliveryCountry});
      await saveEbayProductsToDB(products);
    } else if (source === "etsy") {
      const raw = await fetchEtsyProducts({ query, limit, minPrice, maxPrice, currency, deliveryCountry});
      products = await enrichEtsyProducts(raw);
      await saveEtsyProductsToDB(products);
    }

    res.json({ success: true, count: products.length });
  } catch (error) {
    logger.error("Import failed", error);
    res.status(500).json({ success: false, message: "Import failed" });
  }
});

router.put('/:id/gender', authMiddleware, adminMiddleware, async (req, res) => {
  const { id } = req.params;
  const { gender } = req.body;

  if(!['Male', 'Female', 'Unisex'].includes(gender)) {
    return res.status(400).json({ error: 'Invalid gender' });
  }

  try {
    const { Product } = await getDb();
    const product = await Product.findByPk(id);

    if(!product) {
      return res.status(400).json({ error: 'Product not found' });
    }

    await product.update({ gender });
    res.status(200).json({ message: 'Gender updated successfully' });

  } catch (error) {
    logger.error(`Error updating gender for product ${id}: ${error.message}`);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/enrich', authMiddleware, adminMiddleware, async (req, res) => {
  const { source } = req.body;

  if (source !== "etsy" && source !== "ebay") {
    return res.status(400).json({ success: false, message: "Invalid source to enrich products" });
  }

  try {
    let result;

    if (source === "ebay") {
      result = await enrichEbayProducts();
    } else if (source === "etsy") {
      result = await generateAndUpsertEtsyEmbeddings();
    }
    res.json({ success: true, ...result});
  } catch (error) {
    logger.error("Enrich failed", error);
    res.status(500).json({ success: false, message: "Enrichment failed" });
  }
});
/* v8 ignore end */

router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => { // Make admin only
  const { id } = req.params;
    try {

      const { Product } = await getDb();
      const product = await Product.findByPk(id);

      if(!product) {
        logger.warn(`Failed to delete product with product id: ${id}`);
        return res.status(404).json({ error: "Product not found" });
      }

      const externalId = product.externalId;
      const title = product.title;

      await product.destroy();

      await PineconeDeleteOne(externalId);

      logger.info(`Deleted product id: ${id} successfully`);
  
      res.status(200).json({ message: `${title} Product and embedding deleted`});

    } catch (error) {
      logger.error(`Error deleting product id: ${id}, Error - ${error.message}`);
      res.status(500).json({ error: 'Server error' });
    }
});

export default router;