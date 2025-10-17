import logger from '../logger.js';
import { getPineconeIndex } from './pineconeConfig.js';

export async function PineconeDeleteOne(id) {
  try {
    const index = await getPineconeIndex(); // Get the stable, shared index
    await index.deleteOne(id);
    logger.info(`Deleted vector ${id} from Pinecone.`);
  } catch (err) {
    logger.error(`Failed to delete from Pinecone:`, err.message);
  }
}
