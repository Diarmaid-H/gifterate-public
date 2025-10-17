import dotenv from "dotenv";
import logger from "../logger.js";
import axios from "axios";

dotenv.config();

export const generateGiftIdeasEmbeddingsBatch = async (texts) => {
  try {
    const response = await axios.post(
      "https://api.openai.com/v1/embeddings",
      {
        model: "text-embedding-3-small",
        input: texts,            // <— array of strings
        dimensions: 1536,
      },
      { headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` } }
    );
    // response.data.data is an array aligned to input order
    return response.data.data.map(d => d.embedding);
  } catch (error) {
    logger.error("Error generating batch embeddings:", error.response?.data || error.message);
    return null;
  }
};
