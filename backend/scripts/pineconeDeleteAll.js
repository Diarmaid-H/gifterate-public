import logger from '../utils/logger.js';
import { index } from '../utils/pineconeConfig.js';

async function deleteAllVectors() {
  try {
    await index.deleteAll();
    logger.info('🧹 All vectors deleted from Pinecone index.');
  } catch (err) {
    logger.error('❌ Failed to delete all vectors:', err.message);
  }
}

await deleteAllVectors();