// This file handles when a user clicks submit on the questionnaire

import express from "express";
import dotenv from "dotenv";
import authMiddleware from "../middleware/authMiddleware.js";
import generatePrompt from "../utils/Helpers/generatePrompt.js";
import sendPromptToChatGPT from "../utils/OpenAI/sendPromptToChatGPT.js";
import parseGiftIdeas from "../utils/Helpers/parseGiftIdeas.js";
import generateEmbeddings from "../utils/OpenAI/generateEmbeddings.js";
import pineconeQueryProducts from "../utils/Pinecone/pineconeQueryProducts.js";
import generateEmbeddingsForGiftIdeas from "../utils/Helpers/generateEmbeddingsForGiftIdeas.js";
import pineconeQueryAllEmbeddings from "../utils/Pinecone/pineconeQueryAllEmbeddings.js";
import logger from "../utils/logger.js";
import { questionnaireLimiter } from "../middleware/rateLimitMiddleware.js";
import { getInterestMatches } from "../utils/Helpers/interestsQuery.js";
import { mediaSearchTermMap, mediaExclusionTerms } from "../utils/Helpers/mediaSearchTermMap.js";

dotenv.config();

const router = express.Router();

router.post("/submit", authMiddleware, questionnaireLimiter,  async (req, res) => {
    try {
      const { answers } = req.body;
  
      if (!answers || typeof answers !== "object") {
        logger.warn(`Submit answers failed - answers is an invalid format for user_id=${req.user.user_id} ip=${req.ip} answers type is ${typeof answers}`);
        return res.status(400).json({ error: "Invalid answers format" });
      }

      const gender = answers[2]?.[0] || "";
  
      const prompt = generatePrompt(answers);
      logger.info(`Prompt generated for user_id=${req.user.user_id} ip=${req.ip}.`);

      const giftIdeas = await sendPromptToChatGPT(prompt);
      //logger.info(`Gift ideas generated successfully from prompt for user_id: ${req.user.user_id} - ${giftIdeas}`);

      const giftIdeaEmbeddings = await generateEmbeddingsForGiftIdeas(giftIdeas);
      if(giftIdeaEmbeddings) { logger.info(`Embeddings generated for user_id=${req.user.user_id} ip=${req.ip}`) };

      const productMatches = await pineconeQueryAllEmbeddings(giftIdeaEmbeddings, gender);

      if(productMatches.length === 0) {
        logger.warn(`No products found for user_id=${req.user.user_id} ip=${req.ip}`);
      } else {
        logger.info(`${productMatches.length} Products found for user_id=${req.user.user_id} ip=${req.ip}`);
      }

      //This will find more matches based on the answers using hardcoded values, chosen at random from a selection of search terms related to the answer.
      const interestMatches = await getInterestMatches(answers);

      //Now creating a set for selected answers so that we can exclude any non relevant media related products from the final list.
      //We use the keys from mediaSearchTermMap, and mediaExclusionTerms to check if an answer is NOT selected, then we add the keys, and values to unselectedExclusionTerms.
      //We then check these exclusion terms against the product titles returned, and filter out any non-relevant matches.
      const selectedAnswers = new Set();
      Object.values(answers).flat().forEach(answer => selectedAnswers.add(answer));

      const unselectedMediaTerms = [];

      for(const [answer, keywords] of Object.entries(mediaSearchTermMap)) {
        if(!selectedAnswers.has(answer)) {
          unselectedMediaTerms.push(...keywords.map(k => k.toLowerCase())); // map?
        }
      }

      const unselectedExclusionTerms = [];

      for (const [answer, exclusionList] of Object.entries(mediaExclusionTerms)) {
        if (!selectedAnswers.has(answer)) {
          unselectedExclusionTerms.push(...exclusionList.map(k => k.toLowerCase())); // map?
        }
      }

      const allExclusionTerms = new Set([
        ...unselectedMediaTerms,
        ...unselectedExclusionTerms
      ]);

      const combinedProducts = [
        ...productMatches,
        ...interestMatches
      ];

      const filteredProducts = combinedProducts.filter(product => {
        const title = product.title?.toLowerCase() || "";
        for (const term of allExclusionTerms) {
          if(title.includes(term)) { 
            return false;
          }
        }
        return true;
      });

      // Step 2: Deduplicate first by externalId using a Map
      const uniqueProductsMap = new Map();
      for (const product of filteredProducts) {
        if (!uniqueProductsMap.has(product.externalId)) {
          uniqueProductsMap.set(product.externalId, product);
        }
      }
      const dedupedProducts = Array.from(uniqueProductsMap.values());

      // Step 3: Now shuffle AFTER deduplication
      const shuffledProducts = shuffleArray(dedupedProducts);

      // Step 4: Map to product ids
      const finalShuffledProductIds = shuffledProducts.map(p => p.externalId);

      return res.status(200).json({ productIds: finalShuffledProductIds });
  
    } catch (error) {
      logger.error(`Submit answers error for user_id=${req.user.user_id} ip=${req.ip} Error= ${error.message}`);
      res.status(500).json({ error: "We had a server issue finding your products, please try again." });
    }
});

function shuffleArray(array) {
  const result = [...array]; // Avoid mutating original
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export default router;