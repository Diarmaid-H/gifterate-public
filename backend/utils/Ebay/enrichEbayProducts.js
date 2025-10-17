// utils/enrichProducts.js
import { generateProductDescriptionFromOpenAI } from '../OpenAI/generateProductDescriptionFromOpenAI.js';
import generateEmbeddingInput from '../Helpers/generateEmbeddingInput.js';
import generateEmbeddings from '../OpenAI/generateEmbeddings.js';
import { getPineconeIndex } from '../Pinecone/pineconeConfig.js';
import logger from '../logger.js';
import { getDb } from '../../models/index.js';

const delay = ms => new Promise(res => setTimeout(res, ms));

export async function enrichEbayProducts() {
  const index = await getPineconeIndex();
  const { Product } = await getDb();

  const products = await Product.findAll({
    where: { embeddingEnriched: false, source: "ebay" },
    limit: 20,
  });

  if (!products.length) {
    return { count: 0, message: "No products to enrich." };
  }

  let enrichedCount = 0;

  for (const product of products) {
    const { title, gender } = product;
    if (!title) continue;

    const newDescription = await generateProductDescriptionFromOpenAI({ title });
    if (!newDescription || newDescription.length < 30) continue;

    const embeddingInputText = generateEmbeddingInput({
      title,
      category: null,
      tags: [],
      cleanedDescription: newDescription,
      gender,
    });

    const embedding = await generateEmbeddings(embeddingInputText);
    if (!embedding) continue;

    await product.update({
      description: newDescription,
      embeddingInputText,
      embedding,
      embeddingEnriched: true,
      available: true,
    });

    await index.upsert([{
      id: product.externalId,
      values: embedding,
      metadata: {
        title,
        priceEur: product.priceEur || null,
        priceUsd: product.priceUsd || null,
        gender: gender || "Unisex",
      },
    }]);

    enrichedCount++;
    logger.info(`Enriched ebay product ${product.id}`);
    await delay(300); // avoid hammering APIs
  }

  return { count: enrichedCount, message: `Enriched ${enrichedCount} ebay products.` };
}
