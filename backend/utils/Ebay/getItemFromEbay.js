// This file is used for the automated scripts when checking if there are updates to an ebay product

import axios from "axios";
import { getEbayAppToken } from "./getEbayAccessToken.js";
import logger from "../logger.js";

export async function getItemFromEbay(itemId) {
    const token = await getEbayAppToken();

    if (!token) {
        logger.error("Failed to retrieve eBay OAuth token - getItemFromEbay");
        return null;
    }

    try {
        const url = `https://api.ebay.com/buy/browse/v1/item/${itemId}`;

        const response = await axios.get(url, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
                'X-EBAY-C-MARKETPLACE-ID': 'EBAY_GB',
                'X-EBAY-C-ENDUSERCTX': 'contextualLocation=IE',
                'Accept-Language': 'en-IE',
            },
        });

        // Confirm valid response
        if (response?.data?.itemId) {
            logger.info(`Response received for ${itemId}`);
            console.log(`Response received for ${itemId}`);
        } else {
            logger.warn(`Unexpected API response format for ${itemId}`);
            console.log(`Unexpected API response format for ${itemId}`);
        }

        return response.data;

    } catch (error) {
        if (error.response?.status === 404) {
            // Listing really doesn’t exist
            logger.warn(`eBay listing ${itemId} not found (404)`);
            return null;
        }

        // For all other errors, throw so we can skip in cleanup
        const errorMsg = `Error fetching eBay item ${itemId}: ${error.response?.data?.message || error.message}`;
        logger.error(errorMsg);
        throw new Error(errorMsg);
    }

}