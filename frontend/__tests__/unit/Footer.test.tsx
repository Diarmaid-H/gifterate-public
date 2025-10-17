import { render, screen } from "@testing-library/react";
import Footer from "../../src/components/Footer.tsx";
import { describe, it, expect } from "vitest";

describe("Footer", () => {
  it("renders copyright text", () => {
    render(<Footer />);
    expect(screen.getByText(/© Gifterate/i)).toBeInTheDocument();
  });

  it("renders About link", () => {
    render(<Footer />);
    expect(screen.getByText("About")).toBeInTheDocument();
  });

  //   it("has Instagram link with correct href", () => {
  //     render(<Footer />);
  //     const instaLink = screen.getByRole("link", {
  //       name: "",
  //       hidden: true, // because <FaInstagram /> is an icon with no label
  //     });
  //     expect(instaLink).toHaveAttribute(
  //       "href",
  //       "https://instagram.com/gifterate"
  //     );
  //   });

  it("has LinkedIn link with correct href", () => {
    render(<Footer />);
    const links = screen.getAllByRole("link");
    const linkedinLink = links.find((link) =>
      link.getAttribute("href")?.includes("linkedin.com")
    );
    expect(linkedinLink).toBeDefined();
    expect(linkedinLink).toHaveAttribute(
      "href",
      "https://www.linkedin.com/company/gifterate"
    );
  });
});
