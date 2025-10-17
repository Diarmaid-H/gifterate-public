// __tests__/integration/RecommendedProducts.test.tsx
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
  type Mock,
} from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import React from "react";

let mockLocationState: any = {};
let mockNavigateFn = vi.fn();
let mockAlert = vi.fn();

// react-router-dom mock (preserve other exports)
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<any>("react-router-dom");
  return {
    ...actual,
    useLocation: () => ({ state: mockLocationState }),
    useNavigate: () => mockNavigateFn,
  };
});

// Capture products passed into ProductGrid without breaking render
let latestProducts: any[] = [];
vi.mock("../../src/components/ProductGrid", () => {
  return {
    default: (props: { products: any[] }) => {
      latestProducts = props.products || [];
      return (
        <div data-testid="product-grid-props">
          {latestProducts.map((p) => p.title).join("|")}
        </div>
      );
    },
  };
});

// Button is simple, but in case it pulls in styles or extra deps,
// we can leave it real. If needed later, we can mock it too.

// axios mock
import axios from "axios";
vi.mock("axios");

import dotenv from "dotenv";
dotenv.config();

import RecommendedProducts from "../../src/pages/RecommendedProducts";

const mockScrollTo = vi.fn();
const mockConfirm = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  latestProducts = [];
  mockNavigateFn = vi.fn();

  // reset location state for each test
  mockLocationState = {
    productIds: [],
    quizAnswers: {},
  };

  // jsdom window stubs
  window.scrollTo = mockScrollTo;

  window.confirm = mockConfirm;

  mockAlert = vi.fn();

  window.alert = mockAlert;

  // LocalStorage clean slate
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("RecommendedProducts (integration)", () => {
  const API_BASE_URL = process.env.VITE_API_BASE_URL || "/api";

  it("fetches products by IDs from navigation state, preserves order, and passes ordered list to ProductGrid; also renders quiz answers", async () => {
    // Arrange: navigation state with ids in a specific order + some answers
    mockLocationState = {
      productIds: ["B", "A", "C"],
      quizAnswers: {
        Q1: ["Blue", "Books"],
        Q2: ["Tech"],
      },
    };

    // axios returns data OUT OF ORDER to verify reordering logic
    (axios.post as unknown as Mock).mockResolvedValueOnce({
      status: 200,
      data: [
        {
          id: "db-1",
          externalId: "A",
          title: "Alpha Item",
          priceEur: 10,
          imageUrl: "a.jpg",
          link: "#a",
          location: "IE",
        },
        {
          id: "db-2",
          externalId: "C",
          title: "Charlie Item",
          priceEur: 30,
          imageUrl: "c.jpg",
          link: "#c",
          location: "IE",
        },
        {
          id: "db-3",
          externalId: "B",
          title: "Bravo Item",
          priceEur: 20,
          imageUrl: "b.jpg",
          link: "#b",
          location: "IE",
        },
      ],
    });

    // Act
    render(<RecommendedProducts />);

    // Assert: POST called with the ids from state, in given order
    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        `${API_BASE_URL}/products/by-ids`,
        { ids: ["B", "A", "C"] },
        expect.objectContaining({
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        })
      );
    });

    // Assert: ProductGrid receives the products ordered as ["B","A","C"]
    const grid = await screen.findByTestId("product-grid-props");
    expect(grid.textContent).toBe("Bravo Item|Alpha Item|Charlie Item");

    // Assert: "Your Answers" chips render
    // (They render each answer from quizAnswers)
    expect(screen.getByText("Blue")).toBeInTheDocument();
    expect(screen.getByText("Books")).toBeInTheDocument();
    expect(screen.getByText("Tech")).toBeInTheDocument();
  });

  it("clears productIds, dispatches storage event, and navigates to /questions when clicking Start Over (after confirm)", async () => {
    // Arrange: confirm → true
    mockConfirm.mockReturnValueOnce(true);

    // We don't care about fetching here, but the effect may try if productIds exist.
    // To keep things simple, mock axios.post to a quick empty response.
    (axios.post as unknown as Mock).mockResolvedValueOnce({
      status: 200,
      data: [],
    });

    // Put something in localStorage to verify it gets cleared
    localStorage.setItem("productIds", JSON.stringify(["X1", "X2"]));

    // Spy on dispatchEvent so we can assert it fires a "storage" event
    const spyDispatch = vi.spyOn(window, "dispatchEvent");

    // Act
    render(<RecommendedProducts />);

    // Click "Start Over"
    const btn = await screen.findByText("Start Over");
    fireEvent.click(btn);

    // Assert: confirm was shown
    expect(mockConfirm).toHaveBeenCalledWith(
      "Start a new quiz? This will replace your current recommendations."
    );

    // Assert: localStorage cleared
    expect(localStorage.getItem("productIds")).toBeNull();

    // Assert: a storage event was dispatched
    expect(spyDispatch).toHaveBeenCalledTimes(1);
    const eventArg = spyDispatch.mock.calls[0]?.[0];
    expect(eventArg).toBeInstanceOf(Event);
    expect((eventArg as Event).type).toBe("storage");

    // Assert: navigated to /questions
    expect(mockNavigateFn).toHaveBeenCalledWith("/questions");
  });

  it("does not call the API when productIds is empty (router state and localStorage), leaving the grid empty", async () => {
    // Arrange: empty productIds in router state and nothing in localStorage
    mockLocationState = {
      productIds: [],
      quizAnswers: {},
    };
    localStorage.removeItem("productIds"); // extra safety

    // Act
    render(<RecommendedProducts />);

    // Assert: API NOT called
    await waitFor(() => {
      expect(axios.post).not.toHaveBeenCalled();
    });

    // Assert: no navigation either
    expect(mockNavigateFn).not.toHaveBeenCalled();

    // Assert: ProductGrid rendered but empty (our mock prints joined titles)
    const grid = await screen.findByTestId("product-grid-props");
    expect(grid.textContent).toBe("");
  });

  it("navigates to /questions with current answers when clicking Edit Answers", async () => {
    // Arrange: give the page some existing answers in router state
    mockLocationState = {
      productIds: ["P1", "P2"],
      quizAnswers: {
        Q1: ["Blue", "Books"],
        Q2: ["Tech"],
      },
    };

    // Keep axios fast and harmless for this test
    (axios.post as unknown as Mock).mockResolvedValueOnce({
      status: 200,
      data: [],
    });

    render(<RecommendedProducts />);

    // Act: click "Edit Answers"
    const editBtn = await screen.findByText("Edit Answers");
    fireEvent.click(editBtn);

    // Assert: navigates to /questions with answers in state
    expect(mockNavigateFn).toHaveBeenCalledWith(
      "/questions",
      expect.objectContaining({
        state: expect.objectContaining({
          previousAnswers: {
            Q1: ["Blue", "Books"],
            Q2: ["Tech"],
          },
        }),
      })
    );
  });

  it("alerts and navigates to /login when axios rejects with 401", async () => {
    // Trigger the fetch
    mockLocationState = {
      productIds: ["T1"],
      quizAnswers: {},
    };

    // Make isAxiosError return true only for objects that carry isAxiosError: true
    // (important because axios is mocked via vi.mock('axios'))
    (axios as any).isAxiosError = vi.fn((e: any) => e?.isAxiosError === true);

    // Reject with an Axios-like 401 error
    const err401 = {
      isAxiosError: true,
      response: { status: 401 },
      message: "Unauthorized",
    };
    (axios.post as unknown as Mock).mockRejectedValueOnce(err401);

    render(<RecommendedProducts />);

    await waitFor(() => {
      expect(mockAlert).toHaveBeenCalledWith(
        "You must be logged in to view this page."
      );
      expect(mockNavigateFn).toHaveBeenCalledWith("/login");
    });
  });

  it("falls back to localStorage.productIds when router state is missing, preserves order, and passes ordered products to ProductGrid", async () => {
    // Arrange: no router state
    mockLocationState = undefined as any;

    // Put productIds in localStorage in a specific order
    localStorage.setItem("productIds", JSON.stringify(["X", "Y", "Z"]));

    // axios returns OUT OF ORDER to verify reordering logic
    (axios.post as unknown as Mock).mockResolvedValueOnce({
      status: 200,
      data: [
        {
          id: "db-y",
          externalId: "Y",
          title: "Yankee",
          priceEur: 22,
          imageUrl: "y.jpg",
          link: "#y",
          location: "IE",
        },
        {
          id: "db-z",
          externalId: "Z",
          title: "Zulu",
          priceEur: 33,
          imageUrl: "z.jpg",
          link: "#z",
          location: "IE",
        },
        {
          id: "db-x",
          externalId: "X",
          title: "Xray",
          priceEur: 11,
          imageUrl: "x.jpg",
          link: "#x",
          location: "IE",
        },
      ],
    });

    // Act
    render(<RecommendedProducts />);

    // Assert: API called with localStorage IDs in the same order
    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        `${API_BASE_URL}/products/by-ids`,
        { ids: ["X", "Y", "Z"] },
        expect.objectContaining({
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        })
      );
    });

    // Assert: ProductGrid receives products re-ordered to ["X","Y","Z"]
    const grid = await screen.findByTestId("product-grid-props");
    expect(grid.textContent).toBe("Xray|Yankee|Zulu");
  });

  it("handles missing products from the API by rendering only returned items, preserving requested order for the intersection", async () => {
    // Arrange: request 3 IDs
    mockLocationState = {
      productIds: ["ID3", "ID1", "ID2"], // expected display order if all present
      quizAnswers: {},
    };

    // API returns ONLY 2 of them and out of order
    (axios.post as unknown as Mock).mockResolvedValueOnce({
      status: 200,
      data: [
        {
          id: "db-1",
          externalId: "ID1",
          title: "One",
          priceEur: 10,
          imageUrl: "one.jpg",
          link: "#1",
          location: "IE",
        },
        {
          id: "db-2",
          externalId: "ID2",
          title: "Two",
          priceEur: 20,
          imageUrl: "two.jpg",
          link: "#2",
          location: "IE",
        },
        // Note: ID3 missing
      ],
    });

    render(<RecommendedProducts />);

    // Assert: API called with full set in given order
    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        `${API_BASE_URL}/products/by-ids`,
        { ids: ["ID3", "ID1", "ID2"] },
        expect.objectContaining({
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        })
      );
    });

    // Assert: ProductGrid receives only the returned two, ordered per requested IDs:
    // requested order was ID3, ID1, ID2 — since ID3 is missing, expect ID1 then ID2
    const grid = await screen.findByTestId("product-grid-props");
    expect(grid.textContent).toBe("One|Two");
  });

  it("logs an error (console.error) when the products request fails with a non-401 error and does not navigate", async () => {
    // Arrange: valid state to trigger fetch
    mockLocationState = {
      productIds: ["E1", "E2"],
      quizAnswers: {},
    };

    // Mock a generic failure WITHOUT a 401 response to hit the catch/log path
    const genericErr = new Error("Server exploded");
    (axios.post as unknown as Mock).mockRejectedValueOnce(genericErr);

    // Spy on console.error
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    // Act
    render(<RecommendedProducts />);

    // Assert: console.error called with the expected prefix + error object
    await waitFor(() => {
      expect(errSpy).toHaveBeenCalledTimes(1);
      const [msg, arg] = errSpy.mock.calls[0];
      expect(String(msg)).toMatch(/Failed to fetch recommended products:/i);
      expect(arg).toBe(genericErr);
    });

    // Assert: no redirect happened
    expect(mockNavigateFn).not.toHaveBeenCalled();

    // Assert: ProductGrid rendered with no products (empty output from our mock)
    const grid = await screen.findByTestId("product-grid-props");
    expect(grid.textContent).toBe("");

    // Cleanup
    errSpy.mockRestore();
  });
});
