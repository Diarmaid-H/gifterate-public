// This file generates the product description for the ebay product with a format matching the criteria below.

import OpenAI from 'openai';
import dotenv from 'dotenv';
import logger from '../logger.js';
import axios from "axios";

dotenv.config();

// const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY});

export async function generateProductDescriptionFromOpenAI({ title }) {
    const prompt = `
     Write a high-quality, professional, 50-word product description for a product titled "${title}".

    Structure it as follows:
    1. Begin with a compelling overview of what the product is.
    2. Highlight key features and what makes it unique.
    3. Describe use cases — where, when, and how it’s used.
    4. Explain who the gift is perfect for (include age range, gender, personality types, and lifestyle).
    5. Mention what makes a thoughtful gift.
    6. Use helpful, specific, emotionally aware language that shows the real-world value.

    Avoid fluff or filler. Don’t include HTML tags.
    `.trim();

    try {
        // const response = await openai.chat.completions.create({
        //     model: 'gpt-4-turbo',
        //     messages: [{ role: 'user', content: prompt }],
        //     temperature: 0.9,
        //     max_tokens: 800,
        // });

        const response = await axios.post(
            "https://api.openai.com/v1/chat/completions",
            {
                model: "gpt-4-turbo",
                messages: [{ role: "user", content: prompt }],
                temperature: 0.9,
                max_tokens: 800,
            },
            {
                headers: {
                Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
                },
            }
        );

        return response.data.choices[0]?.message?.content?.trim() || '';
    } catch (error) {
        logger.error("Error generating product description from OpenAI for product: ", title, error.message);
        return '';
    }
}

