import { render, screen, fireEvent } from "@testing-library/react";
import ProductGrid from "../../src/components/ProductGrid";
import { vi, describe, it, expect } from "vitest";

const mockProducts = Array.from({ length: 130 }, (_, i) => ({
  id: `${i + 1}`,
  externalId: `${i + 1} external`,
  title: `Product ${i + 1}`,
  priceEur: 19.99 + i,
  imageUrl: `https://example.com/image${i + 1}.jpg`,
  link: `https://example.com/product${i + 1}`,
  location: "Ireland",
}));

describe("ProductGrid", () => {
  it("renders correct number of products on first page", () => {
    render(<ProductGrid products={mockProducts} />);
    expect(screen.getAllByText(/Product/i).length).toBe(32);
  });

  it("shows next page of products when Next button is clicked", () => {
    render(<ProductGrid products={mockProducts} />);
    fireEvent.click(screen.getByText(">"));
    expect(screen.getByText("Product 33")).toBeInTheDocument();
  });

  it("shows previous page when Prev is clicked", () => {
    render(<ProductGrid products={mockProducts} />);
    fireEvent.click(screen.getByText(">"));
    fireEvent.click(screen.getByText("<"));
    expect(screen.getByText("Product 1")).toBeInTheDocument();
  });

  it("hides Prev on first page", () => {
    render(<ProductGrid products={mockProducts} />);
    expect(screen.queryByText("<")).not.toBeInTheDocument();
  });

  it("hides Next on last page", () => {
    render(<ProductGrid products={mockProducts} />);
    fireEvent.click(screen.getByText(">"));
    fireEvent.click(screen.getByText(">"));
    fireEvent.click(screen.getByText(">"));
    fireEvent.click(screen.getByText(">"));
    expect(screen.queryByText(">")).not.toBeInTheDocument();
  });

  it("highlights the current middle page and allows jumping via numbered buttons", () => {
    render(<ProductGrid products={mockProducts} />);

    // Go to page 4 using Next a few times
    fireEvent.click(screen.getByText(">")); // 2
    fireEvent.click(screen.getByText(">")); // 3
    fireEvent.click(screen.getByText(">")); // 4

    // Page 4 should be highlighted in blue in the middle block
    const btn4 = screen.getByRole("button", { name: "4" });
    expect(btn4.className).toContain(`bg-[#4E39D8]`);

    // The neighbor (page 3) should be gray and clickable
    const btn3 = screen.getByRole("button", { name: "3" });
    expect(btn3.className).toContain(`bg-gray-200`);

    // Click page 3 and verify we’re back there
    fireEvent.click(btn3);
    expect(screen.getByRole("button", { name: "3" }).className).toContain(
      `bg-[#4E39D8]`
    );
    expect(screen.getByText("Product 65")).toBeInTheDocument(); // first item on page 3
  });

  it("jumps to the last page when the last-page button is clicked", () => {
    render(<ProductGrid products={mockProducts} />); // totalPages = 5 for your 130 items

    // The last-page button (text "5") is visible on early pages
    const lastBtn = screen.getByRole("button", { name: "5" });
    // Not selected yet (gray)
    expect(lastBtn.className).toContain(`bg-gray-200`);

    // Click it -> should jump to last page
    fireEvent.click(lastBtn);

    // Now we're on the last page: Next is disabled and the right ellipsis disappears
    expect(screen.queryByText(">")).not.toBeInTheDocument();

    // And a product from the last page should be visible (Product 129 or 130)
    expect(screen.getByText("Product 129")).toBeInTheDocument();
  });

  it("renders 'Price unavailable' if price is null", () => {
    const customProducts = [
      { ...mockProducts[0], priceEur: null as unknown as number },
    ];
    render(<ProductGrid products={customProducts} />);
    expect(screen.getByText("Price unavailable")).toBeInTheDocument();
  });

  it("renders correctly with less than one page of products", () => {
    const shortList = mockProducts.slice(0, 10);
    render(<ProductGrid products={shortList} />);
    expect(screen.getAllByText(/Product/i).length).toBe(10);
  });

  it("scrolls the window when the page changes", () => {
    const scrollSpy = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    render(<ProductGrid products={mockProducts} />);

    // Changing page should trigger the useEffect
    fireEvent.click(screen.getByText(">"));
    expect(scrollSpy).toHaveBeenCalledWith(0, 100);

    scrollSpy.mockRestore();
  });

  it("renders correctly with no products", () => {
    render(<ProductGrid products={[]} />);
    expect(screen.queryByText(/Product/i)).not.toBeInTheDocument();
  });
});
