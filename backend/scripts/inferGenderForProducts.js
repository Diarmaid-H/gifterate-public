// This script is for updating the gender tags on products that have just been imported.
// It infers the gender based on certain words in their title.

import { getDb } from "../models/index.js";
import logger from "../utils/logger.js";

const inferGender = (text = '') => {
  if (/\b(women|female|ladies|woman|lady|girl|girls|mother|mom|mother's|mothers|daughter|her|niece|grandmother|granddaughter|aunt|feminine)\b/i.test(text)) return 'Female';
  if (/\b(men|male|gentlemen|gentleman|boys|man|boy|son|father|fathers|dad|grandfather|grandson|uncle|nephew|masculine)\b/i.test(text)) return 'Male';
  return 'Unisex';
};

const { Product, sequelize } = await getDb();

const transaction = await sequelize.transaction();
let updateCount = 0;

const updateEtsyProductGenders = async () => {
    try {

        const products = await Product.findAll({
            where: {
                source: 'etsy',
                gender: null,
            },
        });

        for (const product of products) {
            const inferredGender = inferGender(product.title);
            if(inferredGender) {
                await product.update({ gender: inferredGender }, { transaction });
                updateCount++;
            }
        }

        await transaction.commit();
        logger.info(`Etsy gender tags updated for ${updateCount} products`);

    } catch (error) {
        await transaction.rollback();
        logger.error('Error updating Etsy product gender tags: ', error);
    }
}

updateEtsyProductGenders();


