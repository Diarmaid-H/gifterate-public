import axios from 'axios';
import { getEbayAppToken } from './getEbayAccessToken.js';
import logger from '../logger.js';

export async function getRateLimits() {
  const token = await getEbayAppToken();
  if (!token) return;

  try {
    const response = await axios.get('https://api.ebay.com/developer/analytics/v1_beta/rate_limit', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      }
    });

    const rateLimits = response.data.rateLimits || [];

    logger.info("Available resources:");
    rateLimits.forEach(entry => console.log(entry.resource));

    const findingServiceRate = rateLimits.find(entry =>
      entry.resource?.toLowerCase().includes('findingservice')
    );

    if (findingServiceRate) {
      logger.info("FindingService API Usage:");
      logger.info(`Limit: ${findingServiceRate.limit}`);
      logger.info(`Remaining: ${findingServiceRate.remaining}`);
      logger.info(`Resets at: ${findingServiceRate.reset}`);
    } else {
      logger.error("Could not find rate info for FindingService.");
    }

    // console.log("📊 eBay API Rate Limit Info:");
    // console.dir(response.data, { depth: null });
  } catch (error) {
    logger.error("Error fetching rate limits:", error.response?.data || error.message);
  }
}
