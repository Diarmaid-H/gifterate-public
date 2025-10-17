import { render, screen, fireEvent } from "@testing-library/react";
import Button from "../../src/components/Button.tsx";
import { describe, it, expect, vi } from "vitest";

describe("Button", () => {
  it("renders with children", () => {
    render(<Button>Click me</Button>);
    expect(
      screen.getByRole("button", { name: "Click me" })
    ).toBeInTheDocument();
  });

  it("calls onClick when clicked", () => {
    const mockClick = vi.fn();
    render(<Button onClick={mockClick}>Click me</Button>);
    fireEvent.click(screen.getByRole("button", { name: "Click me" }));
    expect(mockClick).toHaveBeenCalledTimes(1);
  });

  it("renders with the correct type (default = button)", () => {
    render(<Button>Default</Button>);
    const button = screen.getByRole("button", { name: "Default" });
    expect(button).toHaveAttribute("type", "button");
  });

  it("renders with a custom type (submit)", () => {
    render(<Button type="submit">Submit</Button>);
    const button = screen.getByRole("button", { name: "Submit" });
    expect(button).toHaveAttribute("type", "submit");
  });

  it("applies custom className", () => {
    render(<Button className="bg-red-500">Styled</Button>);
    const button = screen.getByRole("button", { name: "Styled" });
    expect(button).toHaveClass("bg-red-500");
  });
});
