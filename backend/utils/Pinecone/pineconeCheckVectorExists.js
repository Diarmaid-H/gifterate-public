import logger from '../logger.js';
import { getPineconeIndex } from './pineconeConfig.js';

export async function pineconeCheckVectorExists(id) {
  try {
    const index = await getPineconeIndex();
    const result = await index.fetch([id]);

    if (result.vectors && Object.keys(result.vectors).length > 0) {
      logger.info(`Vector ${id} exists:`);
      console.dir(result.vectors[id], { depth: null });
    } else {
      logger.warn(`Vector ${id} not found in Pinecone.`);
    }
  } catch (err) {
    logger.error(`Error fetching vector from Pinecone:`, err.message);
  }
}
