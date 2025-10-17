import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import HomeCards from "../../src/components/HomeCards.tsx";
import * as React from "react";
import dotenv from "dotenv";
dotenv.config();

// Mock ProductCard so we can detect it's rendered correctly
vi.mock("../../src/components/ProductCard", () => ({
  default: ({ title, price }: { title: string; price: number }) => (
    <div>
      <div>{title}</div>
      <div data-testid={`price-${title}`}>{price}</div>
    </div>
  ),
}));

const mockProducts = [
  {
    id: "1",
    title: "Product 1",
    price: 19.99,
    imageUrl: "img1.jpg",
    link: "https://example.com/1",
    location: "Ireland",
  },
  {
    id: "2",
    title: "Product 2",
    price: 29.99,
    imageUrl: "img2.jpg",
    link: "https://example.com/2",
    location: "UK",
  },
];

describe("HomeCards component", () => {
  const API_BASE_URL = process.env.VITE_API_BASE_URL || "/api";

  beforeEach(() => {
    global.fetch = vi.fn().mockResolvedValue({
      json: vi.fn().mockResolvedValue(mockProducts),
    }) as unknown as typeof fetch;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders without crashing", () => {
    render(<HomeCards />);
    expect(screen.getByText(/here's a few examples/i)).toBeInTheDocument();
  });

  it("fetches and displays products", async () => {
    render(<HomeCards />);

    await waitFor(() => {
      const product1 = screen.getAllByText("Product 1");
      const product2 = screen.getAllByText("Product 2");

      expect(product1.length).toBe(2); // appears twice due to infinite scroll logic
      expect(product2.length).toBe(2);
    });

    expect(global.fetch).toHaveBeenCalledWith(
      `${API_BASE_URL}/products/featured`
    );
  });

  it("renders each product twice for the infinite scroll effect", async () => {
    render(<HomeCards />);

    await waitFor(() => {
      const product1 = screen.getAllByText("Product 1");
      const product2 = screen.getAllByText("Product 2");
      expect(product1.length).toBe(2);
      expect(product2.length).toBe(2);
    });
  });

  it("renders 'Price unavailable' when price is null", async () => {
    const products = [
      {
        id: "1",
        title: "Has Price",
        priceEur: 19.9,
        imageUrl: "img1.jpg",
        link: "https://example.com/1",
        location: "IE",
      },
      {
        id: "2",
        title: "No Price",
        priceEur: null as unknown as number, // force null for this test
        imageUrl: "img2.jpg",
        link: "https://example.com/2",
        location: "UK",
      },
    ];

    global.fetch = vi.fn().mockResolvedValue({
      json: vi.fn().mockResolvedValue(products),
    }) as unknown as typeof fetch;

    render(<HomeCards />);

    await waitFor(() => {
      // Titles appear twice each due to [...featured, ...featured]
      expect(screen.getAllByText("Has Price")).toHaveLength(2);
      expect(screen.getAllByText("No Price")).toHaveLength(2);

      expect(screen.getAllByTestId("price-Has Price")[0]).toHaveTextContent(
        "€19.90"
      );

      // Missing price shows fallback twice
      expect(screen.getAllByText("Price unavailable")).toHaveLength(2);
    });
  });

  it("logs an error and renders nothing when fetchFeatured rejects", async () => {
    const err = new Error("Network down");
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    global.fetch = vi.fn().mockRejectedValue(err) as unknown as typeof fetch;

    render(<HomeCards />);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        `${API_BASE_URL}/products/featured`
      );
    });

    // No product titles appear because featured=[]
    expect(screen.queryByText("Product 1")).toBeNull();
    expect(screen.queryByText("Product 2")).toBeNull();

    // Error is logged from the catch block
    expect(errorSpy).toHaveBeenCalledWith(
      "Failed to fetch featured products: ",
      err
    );
  });
});
