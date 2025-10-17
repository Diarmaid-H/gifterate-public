import ProductGrid from "../components/ProductGrid";
import { useState, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Button from "../components/Button";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface Product {
  id: string;
  externalId: string;
  title: string;
  priceEur: number;
  imageUrl: string;
  affiliateLink: string;
  location: string;
}

const RecommendedProducts = () => {
  const location = useLocation(); // To access the state that was passed during navigation (from questionnaire)
  const navigate = useNavigate();

  const productIdsFromState = location.state?.productIds || [];
  const storedProductIds = useMemo(() => {
    return JSON.parse(localStorage.getItem("productIds") || "[]");
  }, []);

  // If productIds have been passed in the state, use them, otherwise use the productIds from localStorage.
  const productIds = useMemo(() => {
    return productIdsFromState?.length ? productIdsFromState : storedProductIds;
  }, [productIdsFromState, storedProductIds]);

  const [products, setProducts] = useState<Product[]>([]);

  const quizAnswersFromState = location.state?.quizAnswers;
  const storedQuizAnswers = useMemo(() => {
    return JSON.parse(localStorage.getItem("quizAnswers") || "{}") as {
      [key: string]: string[];
    };
  }, []);

  const quizAnswers: { [key: string]: string[] } = useMemo(() => {
    return quizAnswersFromState || storedQuizAnswers;
  }, [quizAnswersFromState, storedQuizAnswers]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (productIds.length === 0) return;

    //const token = localStorage.getItem("token"); // Update this ******************************************

    const fetchProducts = async () => {
      try {
        const res = await axios.post(
          `${API_BASE_URL}/products/by-ids`,
          { ids: productIds },
          {
            headers: {
              "Content-Type": "application/json",
            },
            withCredentials: true,
          }
        );

        // if (res.status === 401) {
        //   alert("You must be logged in to view this page.");
        //   navigate("/login");
        //   return;
        // }

        //setProducts(res.data);

        // Ensure all IDs are strings (just in case)
        const ids = productIds.map(String);
        const products = res.data as Product[];

        // Build lookup map
        const lookup = new Map(products.map((p) => [String(p.externalId), p]));

        // Reorder
        const ordered = ids
          .map((id: string) => lookup.get(id))
          .filter(Boolean) as Product[];

        if (ordered.length === 0) {
          window.alert(
            "No products were found for your answers. Try Edit Answers or Start Over."
          );
        }

        setProducts(ordered);
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          if (error.response?.status === 401) {
            alert("You must be logged in to view this page.");
            navigate("/login");
            return;
          }
          // other Axios-specific handling
          console.error("Failed to fetch recommended products:", error.message);
        } else {
          // non-Axios error (network abort, thrown string, etc.)
          console.error("Failed to fetch recommended products:", error);
        }
      }
    };

    fetchProducts();
  }, [productIds]);

  const handleStartNewQuiz = () => {
    if (
      window.confirm(
        "Start a new quiz? This will replace your current recommendations."
      )
    ) {
      localStorage.removeItem("productIds");
      window.dispatchEvent(new Event("storage")); // To trigger the navbar to update
      navigate("/questions");
    }
  };

  return (
    <div className="flex flex-col max-screen-xl w-full min-h-screen bg-white mx-auto">
      <div className="py-4 pb-20">
        <div className="">
          <div className="flex flex-col justify-center md:flex-row md:justify-between items-center max-w-screen-xl mx-auto w-full px-4 sm:px-6">
            <h1 className="text-[#0a1931] text-3xl lg:text-4xl font-bold pt-4 pb-4 sm:pb-8 sm:pt-8 pl-2 sm:pl-2 lg:pl-16 pr-6 transition-all duration-300">
              We found some great gift ideas for you!
            </h1>
          </div>
        </div>
        <div className="max-w-screen-xl w-full mx-auto mb-6">
          <div className="px-6 sm:px-8 lg:px-22 transition-all duration-300">
            <h4 className="text-gray-600 font-bold">Your Answers</h4>
          </div>
          <div className="flex flex-wrap gap-2 mx-6 sm:mx-8 lg:mx-22 mt-4 transition-all duration-300">
            {Object.entries(quizAnswers).flatMap(([questionId, answers]) =>
              answers.map((answer) => (
                <span
                  key={`${questionId}-${answer}`}
                  className="whitspace-nowrap px-3 py-2 text-gray-700 font-semibold rounded-xl bg-[#E0DDF8] text-xs sm:text-sm"
                >
                  {answer}
                </span>
              ))
            )}
          </div>
          <div className="mt-4">
            <Button
              onClick={handleStartNewQuiz}
              className="bg-[#9487E7] text-white text-sm sm:text-md font-medium px-6 ml-6 sm:ml-8 lg:ml-22 sm:px-6 py-2 mt-4 mr-4 rounded-lg hover:bg-[#FFC759] transition-all duration-300 hover:text-[#0a1931]"
            >
              Start Over
            </Button>
            <Button
              onClick={() => {
                navigate("/questions", {
                  state: { previousAnswers: quizAnswers },
                });
              }}
              className="bg-[#4E39D8] text-white text-sm sm:text-md font-medium px-6 sm:px-4 py-2 mt-4 mr-2 rounded-lg shadow hover:bg-[#FFC759] hover:text-[#0a1931] transition-all duration-300"
            >
              Edit Answers
            </Button>
          </div>
        </div>
        <ProductGrid products={products} />
        <p className=" ml-6 sm:ml-28 mt-12 italic text-gray-600 text-sm">
          Product data provided by eBay and Etsy.
        </p>
      </div>
    </div>
  );
};

export default RecommendedProducts;
