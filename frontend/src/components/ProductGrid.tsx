import ProductCard from "../components/ProductCard";
import { useState, useEffect } from "react";

interface ProductGridProps {
  products: {
    id: string;
    externalId: string;
    title: string;
    priceEur: number;
    imageUrl: string;
    affiliateLink: string;
    location: string;
  }[];
  //onDelete?: (id: string) => void;
}

const PRODUCTS_PER_PAGE = 32;

const ProductGrid = ({ products }: ProductGridProps) => {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.ceil(products.length / PRODUCTS_PER_PAGE);
  const indexOfLastProduct = currentPage * PRODUCTS_PER_PAGE;
  const indexOfFirstProduct = indexOfLastProduct - PRODUCTS_PER_PAGE;
  const currentProducts = products.slice(
    indexOfFirstProduct,
    indexOfLastProduct
  );

  const pageNumbers = [...Array(totalPages)].map((_, i) => i + 1);

  useEffect(() => {
    window.scrollTo(0, 100);
  }, [currentPage]);

  return (
    <>
      {/* <div className="flex justify-center flex-wrap max-w-[1200px] mx-auto px-2 sm:px-6 md:px-12"> */}
      <div className="max-w-screen-xl w-full mx-auto px-0 sm:px-6 lg:px-18">
        <div className="grid grid-cols-1 place-items-center sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 md:gap-4 xl:gap-4">
          {currentProducts.map((product, index) => (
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
              link={product.affiliateLink}
              location={product.location}
              //onDelete={onDelete}
            />
          ))}
        </div>
        {/* Pagination controls */}
        <div className="flex justify-center mt-10">
          {currentPage > 1 && (
            <button
              className="mr-3 px-3 py-1 bg-[#4e39d82c] rounded cursor-pointer hover:bg-[#4e39d859]"
              onClick={() => setCurrentPage((prev) => prev - 1)}
            >
              &lt;
            </button>
          )}

          {pageNumbers.map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`px-3 py-1 mx-0.5 rounded cursor-pointer ${
                currentPage === page
                  ? "bg-[#4E39D8] text-white font-semibold"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              {page}
            </button>
          ))}

          {currentPage < totalPages && (
            <button
              className="ml-3 px-3 py-1 bg-[#4e39d82c] rounded cursor-pointer hover:bg-[#4e39d859]"
              onClick={() => setCurrentPage((prev) => prev + 1)}
            >
              &gt;
            </button>
          )}
        </div>
      </div>
    </>
  );
};

export default ProductGrid;
