import { getDb } from "../../models/index.js";
import generateEmbeddingInput from "../Helpers/generateEmbeddingInput.js";
import generateEmbeddings from "../OpenAI/generateEmbeddings.js";
import { getPineconeIndex } from "../Pinecone/pineconeConfig.js";
import logger from "../logger.js";

const delay = (ms) => new Promise((res) => setTimeout(res, ms));

export const generateAndUpsertEtsyEmbeddings = async () => {
    const { Product } = await getDb();
    const index = await getPineconeIndex();
    const BATCH_SIZE = 20;

    let enrichedCount = 0;

        const products = await Product.findAll({
            where: {
                source: 'etsy',
                embeddingEnriched: false,
            },
            limit: BATCH_SIZE,
        });

        if(!products.length) {
            logger.info("All etsy products have been processed!");
        }

        for (const product of products) {
            const { title, description, tags = [], externalId, gender} = product;

            if(!title) {
                logger.warn(`Skipping product ${product.id} - missing title`);
                continue;
            }

            const embeddingInputText = generateEmbeddingInput({
                title,
                description,
                tags,
                gender,
            });

            const embedding = await generateEmbeddings(embeddingInputText);
            if (!embedding) {
                logger.warn(`Embedding failed for Etsy product ${externalId}`);
                continue;
            }

            await product.update({
                embeddingInputText,
                embedding,
                embeddingEnriched: true,
            });

            await index.upsert([
                {
                    id: externalId,
                    values: embedding,
                    metadata: {
                        title,
                        priceEur: product.priceEur || null,
                        priceUsd: product.priceUsd || null,
                        gender: gender || "Unisex",
                    },
                },
            ]);

            logger.info(`Generated and upserted embedding for etsy product ${externalId}`);
            enrichedCount++;
            await delay(300);
        }

    return { count: enrichedCount, message: `Enriched ${enrichedCount} etsy products.` };
};

//generateAndUpsertEtsyEmbeddings();