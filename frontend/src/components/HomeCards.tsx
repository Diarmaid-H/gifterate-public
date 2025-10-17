// This file displays the example product cards on the home page

import ProductCard from "./ProductCard";
import { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface Product {
  id: string;
  externalId: string;
  title: string;
  priceEur: number;
  imageUrl: string;
  link: string;
  location: string;
}

const HomeCards = () => {
  const [featured, setFeatured] = useState<Product[]>([]);

  // Set the stateHook to an empty array of type Product initially.
  // The component mounts which triggers the useEffect, and this will call fetchFeatured which returns the products,
  // Which updates the state hook, which will re-render the component -
  // but useEffect is only used once on mount, so there is no endless loop of reloads.
  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/products/featured`);
        const data = await res.json();
        setFeatured(data);
      } catch (error) {
        console.error("Failed to fetch featured products: ", error);
      }
    };

    fetchFeatured();
  }, []);

  return (
    <div className="bg-[#F0EEFC] py-4 md:py-8 flex flex-col w-full min-h-screen">
      <div className="w-full flex justify-center max-w-screen-xl mx-auto">
        <h1 className="text-[#0a1931] underline text-3xl md:text-5xl font-bold sm:ml-24 pt-12 pb-8 sm:pb-12">
          Here's a few examples
        </h1>
      </div>
      <div className="relative w-full overflow-hidden">
        {/* Spread featured twice to create seamless loop */}
        {/* .map() maps over each Product in the array from featured, and returns a ProductCard component */}
        <div className="flex w-max gap-4 sm:gap-12 animate-infinite-scroll hover:[animation-play-state:paused]">
          {[...featured, ...featured].map((product, index) => (
            <ProductCard
              key={index}
              id={product.id}
              externalId={product.externalId}
              image={product.imageUrl}
              title={product.title}
              price={
                product.priceEur != null
                  ? `€${product.priceEur.toFixed(2)}`
                  : "Price unavailable"
              }
              link={product.link}
              location={product.location}
            />
          ))}
        </div>
      </div>
      <div className="flex justify-end mt-12 mr-6 lg:mr-22 pb-8">
        <p className="text-gray-700 italic text-sm sm:text-base">
          Product data provided by eBay and Etsy
        </p>
      </div>
    </div>
  );
};

export default HomeCards;
