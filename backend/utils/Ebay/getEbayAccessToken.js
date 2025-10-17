import axios from 'axios';
import dotenv from 'dotenv';
import logger from '../logger.js';
dotenv.config();

export async function getEbayAppToken() {
  const clientId = process.env.EBAY_CLIENT_ID;
  const clientSecret = process.env.EBAY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    logger.error("Missing eBay API credentials: EBAY_CLIENT_ID or EBAY_CLIENT_SECRET is not set.");
    return null;
  }

  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

  //const credentials = Buffer.from(`${process.env.EBAY_CLIENT_ID}:${process.env.EBAY_CLIENT_SECRET}`).toString('base64');

  try {
    const response = await axios.post('https://api.ebay.com/identity/v1/oauth2/token', 
      new URLSearchParams({
        grant_type: 'client_credentials',
        scope: 'https://api.ebay.com/oauth/api_scope'
      }), 
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': `Basic ${credentials}`
        }
      }
    );

    return response.data.access_token;
  } catch (error) {
    logger.error("Failed to get eBay token:", error.response?.data || error.message);
    return null;
  }
}
