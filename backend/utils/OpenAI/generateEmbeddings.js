import axios from "axios";
import dotenv from "dotenv";
import logger from "../logger.js";

dotenv.config();

const generateEmbeddings = async (text) => {
    try {
        const response = await axios.post(
            'https://api.openai.com/v1/embeddings',
            {
                model: 'text-embedding-3-small',
                input: text,
                dimensions: 1536,
            },
            {
                headers: {
                    'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
                }
            }
        );

        return response.data.data[0].embedding;
    } catch (error) {
        logger.error('Error generating embedding:', error.response?.data || error.message);
        return null;
    }
};

export default generateEmbeddings;