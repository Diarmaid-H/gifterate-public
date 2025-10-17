//import ProductGrid from "../components/ProductGrid";
import { useState, useEffect } from "react";
import axios from "axios";
import AdminProductGrid from "../components/AdminProductGrid";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

//So the state hook knows how to access Product[]
interface Product {
  id: string;
  title: string;
  priceEur: number;
  imageUrl: string;
  link: string;
  location: string;
  gender: string;
}

const AllProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/products/all`, {
          withCredentials: true,
        });
        setProducts(res.data);
      } catch (error) {
        console.error("Failed to fetch products:", error);
      }
    };

    fetchProducts();
  }, []);

  const handleGenderUpdate = async (id: string, newGender: string) => {
    try {
      const res = await axios.put(
        `${API_BASE_URL}/products/${id}/gender`,
        { gender: newGender },
        { withCredentials: true }
      );
      if (res.status === 200) {
        setProducts((prev) =>
          prev.map(
            (product) =>
              product.id === id ? { ...product, gender: newGender } : product //??
          )
        );
      }
    } catch (error) {
      console.error("Error updating gender: ", error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await axios.delete(`${API_BASE_URL}/products/${id}`, {
        withCredentials: true,
      });
      if (res.status === 200) {
        setProducts((prev) => prev.filter((product) => product.id !== id));
      }
    } catch (error) {
      console.error("Error deleting product:", error);
    }
  };

  return (
    <div className="flex flex-col w-full min-h-screen bg-white">
      <div className="py-8 pb-20">
        <h1 className="text-black text-4xl font-bold py-8 px-16">
          Browse All Products
        </h1>
        <AdminProductGrid
          products={products}
          onGenderUpdate={handleGenderUpdate}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
};

export default AllProducts;
