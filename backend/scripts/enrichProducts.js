// This script begins the process of generating descriptions for ebay products, before then generating and upserting embeddings to pinecone
// The descriptions are used to give more context to the embeddings when querying products.

import { generateProductDescriptionFromOpenAI } from '../utils/OpenAI/generateProductDescriptionFromOpenAI.js';
import generateEmbeddingInput from '../utils/Helpers/generateEmbeddingInput.js';
import generateEmbeddings from '../utils/OpenAI/generateEmbeddings.js';
import { getPineconeIndex } from '../utils/Pinecone/pineconeConfig.js';
import logger from '../utils/logger.js';

let Product;

const delay = ms => new Promise(res => setTimeout(res, ms));

const withRetry = async (fn, maxAttempts = 3) => {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      return await fn();
    } catch (err) {
      logger.warn(`Retry ${i + 1} failed:`, err.message);
      await delay(1000);
    }
  }
  return '';
};

const enrichProducts = async () => {
    const index = await getPineconeIndex();

    if(!Product) {
        const db = await (await import('../models/loadModels.js')).loadModels();
        Product = db.Product;
    }

    const BATCH_SIZE = 50;
    const TOTAL = 5000;
    const iterations = Math.ceil(TOTAL / BATCH_SIZE);

    for(let i = 0; i < iterations; i++) {
        logger.info(`Starting batch ${i + 1}/${iterations}...`);

        const products = await Product.findAll({
            where: { embeddingEnriched: false, source: "ebay" },
            limit: BATCH_SIZE,
        });

        if (!products.length) {
            logger.info("No more products to process.");
            break;
        }

        for (const product of products) {
            const { title } = product;

            if(!title) {
                logger.warn(`Skipping product ${product.id} — missing title`);
                continue;
            }

            const newDescription = await withRetry(() =>
                generateProductDescriptionFromOpenAI({ title })
            );

            if (!newDescription || newDescription.length < 50) {
                logger.warn(`GPT returned weak or empty description for ${product.id}`);
                continue;
            }

            const tags = [];

            const embeddingInputText = generateEmbeddingInput({
                title,
                category: null,
                tags: [],
                cleanedDescription: newDescription,
                gender: product.gender,
            });

            const embedding = await generateEmbeddings(embeddingInputText);
            if (!embedding) {
                logger.warn(`No embedding generated for product ${product.ebayId}`);
                continue;
            }

            await product.update({
                description: newDescription,
                embeddingInputText,
                embedding,
                embeddingEnriched: true,
                available: true,
            });

            await index.upsert([
                {
                id: product.externalId,
                values: embedding,
                metadata: {
                    title,
                    priceEur: product.priceEur || null,
                    priceUsd: product.priceUsd || null,
                    gender,
                },
                },
            ]);

            logger.info(`Enriched and embedded product ${product.id}`);
            await delay(300);
        }
    }

    logger.info("Enriched products.");
}

enrichProducts();