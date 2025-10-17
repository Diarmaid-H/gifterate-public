// This file is for manually upserting product embeddings to Pinecone

import { getPineconeIndex } from './pineconeConfig.js';
// import { loadModels } from '../../models/loadModels.js';
import { getDb } from '../../models/index.js';
import logger from '../logger.js';

export async function pineconeUpsertProductEmbeddings() {
  // const { Product } = await loadModels();
  const index = await getPineconeIndex();
  const { Product } = await getDb();
  const products = await Product.findAll();

  const vectors = products.map(product => ({
    id: product.ebayId,
    values: product.embedding,
    metadata: {
      title: product.title,
    //   imageUrl: product.imageUrl,
    //   price: product.priceEur,
    //   link: product.affiliateLink,
    },
  }));

  const batchSize = 100;
  for (let i = 0; i < vectors.length; i += batchSize) {
    const batch = vectors.slice(i, i + batchSize);
    await index.upsert(batch);
  }

  logger.info(`Upserted ${vectors.length} product embeddings to Pinecone.`);
}
