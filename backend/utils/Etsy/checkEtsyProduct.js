import axios from "axios";
import dotenv from "dotenv";
import he from "he";

dotenv.config();

const ETSY_API_KEY = process.env.ETSY_API_KEY;

export async function checkEtsyProduct(product) {
  try {
    const response = await axios.get(
      `https://openapi.etsy.com/v3/application/listings/${product.externalId}`,
      {
        headers: { "x-api-key": ETSY_API_KEY },
      }
    );

    const listing = response.data;

    // Delete if listing not active or out of stock
    // (keep only listings that are active AND quantity > 0)
    if (listing.state !== "active" || !(listing.quantity > 0)) {
      return { exists: false };
    }

    // Check for changes
    const changes = {};

    if (listing.title) {
        const decodedTitle = he.decode(listing.title);
            if (decodedTitle !== product.title) {
                changes.title = decodedTitle;
            }
    }
    if (listing.price?.amount) {
      const newPrice = listing.price.amount / 100;
      if (newPrice !== product.price) {
        changes.price = newPrice;
      }
    }

    if (listing.image && listing.image !== product.imageUrl) {
      changes.imageUrl = listing.image;
    }

    if (
      listing.Shop?.shop_location &&
      listing.Shop.shop_location !== product.location
    ) {
      changes.location = listing.Shop.shop_location;
    }

    return {
      exists: true,
      changes
    };
  } catch (error) {
    if (error.response && error.response.status === 404) {
      return { exists: false }; // Listing is gone
    }
    throw error; // Other errors bubble up
  }
}
