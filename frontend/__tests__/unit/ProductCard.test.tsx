import { render, screen, fireEvent } from "@testing-library/react";
import { vi, describe, it, expect } from "vitest";
import ProductCard from "../../src/components/ProductCard";

describe("ProductCard", () => {
  const defaultProps = {
    id: "123",
    externalId: "abc123",
    image: "https://example.com/image.jpg",
    title: "Test Product",
    price: "€29.99",
    link: "https://example.com/product",
    location: "Ireland",
  };

  it("renders the image with correct src and alt", () => {
    render(<ProductCard {...defaultProps} />);
    const img = screen.getByAltText(/product image/i);
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute("src", defaultProps.image);
  });

  it("displays the product title", () => {
    render(<ProductCard {...defaultProps} />);
    expect(screen.getByText(defaultProps.title)).toBeInTheDocument();
  });

  it("displays the price", () => {
    render(<ProductCard {...defaultProps} />);
    expect(screen.getByText(defaultProps.price)).toBeInTheDocument();
  });

  it("displays the shipping location", () => {
    render(<ProductCard {...defaultProps} />);
    expect(screen.getByText(/ships from/i)).toHaveTextContent(
      `Ships from: ${defaultProps.location}`
    );
  });

  it("renders the external product link", () => {
    render(<ProductCard {...defaultProps} />);
    const links = screen.getAllByRole("link", { name: /buy now/i });
    expect(links[0]).toHaveAttribute("href", defaultProps.link);
    expect(links[0]).toHaveAttribute("target", "_blank");
    expect(links[0]).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("renders the Buy Now icon inside the button", () => {
    render(<ProductCard {...defaultProps} />);
    const svg = screen
      .getByRole("link", { name: /buy now/i })
      .querySelector("svg");
    expect(svg).toBeInTheDocument();
  });
});
