import { PineconeDeleteOne } from "../../utils/Pinecone/pineconeDeleteOne.js";
import { logDeletedProduct } from "./logEtsyProduct.js";
import logger from "../../utils/logger.js";
import dotenv from "dotenv";

dotenv.config();

export async function deleteEtsyProduct(product) {
    try { 
        logger.info(`Deleting ended listing: ${product.title} (${product.externalId})`);

        if (process.env.NODE_ENV === "production" || process.env.NODE_ENV === "development") {
            await PineconeDeleteOne(product.externalId);
            console.log(`Deleted embedding from pinecone for ${product.title} (${product.externalId})`);
        } else {
            logger.info(`Skipping Pinecone delete for ${product.title} in ${process.env.NODE_ENV} mode`);
        }
        await product.destroy();
        console.log(`Deleted product from database for ${product.title} (${product.externalId})`);
        await logDeletedProduct(product);
    } catch (error) {
        logger.error(`Failed to delete ${product.externalId}: ${error.message}`);
        throw error;
    }
}
