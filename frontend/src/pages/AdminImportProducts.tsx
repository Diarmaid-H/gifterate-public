import { useState } from "react";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const ImportProducts = () => {
  const [source, setSource] = useState("ebay");
  const [query, setQuery] = useState("");
  const [quantity, setQuantity] = useState(10);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [currency, setCurrency] = useState("GBP");
  const [country, setCountry] = useState("IE");

  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);

    try {
      const response = await axios.post(`${API_BASE_URL}/products/import`, {
        source,
        query,
        limit: quantity,
        minPrice,
        maxPrice,
        currency,
        country,
      });

      setMessage(
        response.data?.message ||
          `Successfully imported ${response.data?.count || 0} products.`
      );
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Something went wrong during import."
      );
    }
  };

  const handleEnrichEbay = async () => {
    try {
      const response = await axios.post(`${API_BASE_URL}/products/enrich`, {
        source: "ebay",
      });
      setMessage(response.data.message);
    } catch (error: any) {
      setError(
        error.response?.data?.message || "Failed to enrich eBay products."
      );
    }
  };

  const handleEnrichEtsy = async () => {
    try {
      const response = await axios.post(`${API_BASE_URL}/products/enrich`, {
        source: "etsy",
      });
      setMessage(response.data.message);
    } catch (error: any) {
      setError(
        error.response?.data?.message || "Failed to enrich Etsy products."
      );
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-100 py-8">
      <div className="bg-white px-10 py-10 rounded-3xl max-w-[600px] w-full border-2 border-gray-100 shadow-lg mb-6">
        <h1 className="text-[#0a1931] text-3xl font-semibold mb-6">
          Import Products
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-1 text-gray-700 font-medium">
              Source
            </label>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="w-full border-2 border-gray-200 rounded-xl p-2"
            >
              <option value="ebay">eBay</option>
              <option value="etsy">Etsy</option>
            </select>
          </div>

          <div>
            <label className="block mb-1 text-gray-700 font-medium">
              Search Term
            </label>
            <input
              type="text"
              placeholder="e.g. golf shirt"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full border-2 border-gray-200 rounded-xl p-2"
            />
          </div>

          <div>
            <label className="block mb-1 text-gray-700 font-medium">
              Quantity
            </label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-full border-2 border-gray-200 rounded-xl p-2"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-gray-700 font-medium">
                Min Price
              </label>
              <input
                type="number"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full border-2 border-gray-200 rounded-xl p-2"
              />
            </div>
            <div>
              <label className="block mb-1 text-gray-700 font-medium">
                Max Price
              </label>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full border-2 border-gray-200 rounded-xl p-2"
              />
            </div>
          </div>

          <div>
            <label className="block mb-1 text-gray-700 font-medium">
              Currency
            </label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full border-2 border-gray-200 rounded-xl p-2"
            >
              <option value="GBP">GBP</option>
              <option value="EUR">EUR</option>
              <option value="USD">USD</option>
            </select>
          </div>

          <div>
            <label className="block mb-1 text-gray-700 font-medium">
              Delivery Country
            </label>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full border-2 border-gray-200 rounded-xl p-2"
            >
              <option value="IE">Ireland (IE)</option>
              <option value="UK">United Kingdom (UK)</option>
              <option value="EU">Europe (EU)</option>
            </select>
          </div>

          {error && <p className="text-red-500">{error}</p>}
          {message && <p className="text-green-600">{message}</p>}

          <button
            type="submit"
            className="w-full py-3 mt-2 bg-[#4e39d8] text-white rounded-xl shadow-md hover:scale-[1.01] transition cursor-pointer"
          >
            Import
          </button>
        </form>
      </div>
      <div className="">
        <button
          type="button"
          className="w-full py-3 mt-2 bg-[#f2e313] text-black rounded-xl shadow-md hover:scale-[1.01] transition cursor-pointer"
          onClick={handleEnrichEbay}
        >
          Enrich Ebay Products
        </button>
        <button
          type="button"
          className="w-full py-3 mt-6 bg-[#f97c00] text-white rounded-xl shadow-md hover:scale-[1.01] transition cursor-pointer"
          onClick={handleEnrichEtsy}
        >
          Enrich Etsy Products
        </button>
      </div>
    </div>
  );
};

export default ImportProducts;
