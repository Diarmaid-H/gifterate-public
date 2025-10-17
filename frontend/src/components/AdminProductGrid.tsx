import AdminProductCard from "../components/AdminProductCard";
import { useState, useEffect } from "react";

interface AdminProductGridProps {
  products: {
    id: string;
    title: string;
    priceEur: number;
    imageUrl: string;
    link: string;
    location: string;
    gender: string;
  }[];
  onDelete?: (id: string) => void;
  onGenderUpdate: (id: string, gender: string) => void;
}

const PRODUCTS_PER_PAGE = 30;

const AdminProductGrid = ({
  products,
  onDelete,
  onGenderUpdate,
}: AdminProductGridProps) => {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.ceil(products.length / PRODUCTS_PER_PAGE);
  const indexOfLastProduct = currentPage * PRODUCTS_PER_PAGE;
  const indexOfFirstProduct = indexOfLastProduct - PRODUCTS_PER_PAGE;
  const currentProducts = products.slice(
    indexOfFirstProduct,
    indexOfLastProduct
  );

  useEffect(() => {
    window.scrollTo(0, 100);
  }, [currentPage]);

  return (
    <>
      <div className="flex justify-center flex-wrap max-w-[1200px] mx-auto px-16 md:px-12">
        {currentProducts.map((product, index) => (
          <AdminProductCard
            key={index}
            id={product.id}
            image={product.imageUrl}
            title={product.title}
            price={
              product.priceEur != null
                ? `€${product.priceEur.toFixed(2)}`
                : "Price unavailable"
            }
            link={product.link}
            location={product.location}
            gender={product.gender}
            onDelete={onDelete}
            onGenderUpdate={onGenderUpdate}
          />
        ))}
      </div>
      {/* Pagination controls */}
      <div className="flex justify-center mt-10 space-x-1">
        <button
          className="px-3 py-1 bg-gray-300 rounded cursor-pointer hover:bg-gray-400"
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((prev) => prev - 1)}
        >
          Prev
        </button>

        {currentPage > 2 && (
          <>
            <button
              className={`px-3 py-1 rounded cursor-pointer ${
                currentPage === 1 ? "bg-blue-500 text-white" : "bg-gray-300"
              }`}
              onClick={() => setCurrentPage(1)}
            >
              1
            </button>
            {currentPage > 3 && (
              <span data-testid="pagination-ellipsis" className="px-2">
                ...
              </span>
            )}
          </>
        )}

        {[-1, 0, 1].map((offset) => {
          const page = currentPage + offset;
          if (page > 1 && page < totalPages) {
            return (
              <button
                key={page}
                className={`px-3 py-1 rounded cursor-pointer ${
                  currentPage === page
                    ? "bg-blue-500 text-white"
                    : "bg-gray-300"
                }`}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            );
          }
          return null;
        })}

        {currentPage < totalPages - 1 && (
          <>
            {currentPage < totalPages - 2 && (
              <span data-testid="pagination-ellipsis" className="px-2">
                ...
              </span>
            )}
            <button
              className={`px-3 py-1 rounded cursor-pointer ${
                currentPage === totalPages
                  ? "bg-blue-500 text-white"
                  : "bg-gray-300"
              }`}
              onClick={() => setCurrentPage(totalPages)}
            >
              {totalPages}
            </button>
          </>
        )}

        <button
          className="px-3 py-1 bg-gray-300 rounded hover:bg-gray-400 cursor-pointer"
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage((prev) => prev + 1)}
        >
          Next
        </button>
      </div>
    </>
  );
};

export default AdminProductGrid;
