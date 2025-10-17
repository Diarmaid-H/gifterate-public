// This file is used to make each individual embedding query to Pinecone

import logger from "../logger.js";
import { getPineconeIndex } from "./pineconeConfig.js";

// This very slightly adds randomness to the embeddings values to ensure less predictability.
const addNoiseToEmbedding = (embedding, noiseLevel) => {
  return embedding.map(val => val + (Math.random() * 2 - 1) * noiseLevel);
};

const pineconeQueryProducts = async (embedding, gender) => {
  try {
    const index = await getPineconeIndex(); // Safe, stable index

    const genderFilter =
      gender === "Male"
        ? { gender: { $ne: "Female" } } // Not Female
        : gender === "Female"
        ? { gender: { $ne: "Male" } }   // Not Male
        : undefined; 

    const noisyEmbedding = addNoiseToEmbedding(embedding, 0.1);

    const result = await index.query({
      vector: noisyEmbedding,
      topK: 3,
      includeMetadata: true,
      filter: genderFilter,
    });

    if (!result.matches || result.matches.length === 0) {
      logger.warn("No matches returned from Pinecone.");
      return [];
    }

    //Second filter in case the gender filter from the pinecone query didn't catch all of the unwanted gender products.
    let filteredResults = result.matches.filter((product) => {
      const productGender = product.metadata?.gender;
      if (!productGender) return false;
      if (gender === "Male") return productGender !== "Female";
      if (gender === "Female") return productGender !== "Male";
      return true;
    });

    return filteredResults.map((match) => ({
      externalId: match.id,
      score: match.score,
      title: match.metadata?.title,
    }));

  } catch (error) {
    logger.error("Error querying Pinecone:", error);
    return [];
  }
};

export default pineconeQueryProducts;
