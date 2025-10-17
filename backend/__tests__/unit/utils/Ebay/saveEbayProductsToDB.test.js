import { mockDb, mockUpsert } from "../../../../__mocks__/mockDb.js";
import { describe, it, expect, vi, beforeEach } from "vitest";
import * as priceUtils from "../../../../utils/Ebay/getEbayProductPrice.js";
import { inferGender } from "../../../../utils/Ebay/inferGender.js";

// Static mock of getDb to return mockDb
vi.mock("../../../../models/index.js", () => mockDb);

// Mock utils
vi.mock("../../../../utils/Ebay/getEbayProductPrice.js", () => ({
  getEbayProductPrice: vi.fn()
}));

vi.mock("../../../../utils/Ebay/inferGender.js", () => ({
  inferGender: vi.fn()
}));

let saveEbayProductsToDB;

beforeEach(async () => {
  const module = await import("../../../../utils/Ebay/saveEbayProductsToDB.js");
  saveEbayProductsToDB = module.saveEbayProductsToDB; // use the named export
});

describe("saveEbayProductsToDB", () => {
  beforeEach(() => {
    mockUpsert.mockReset();
    priceUtils.getEbayProductPrice.mockReset();
    inferGender.mockReset();
  });

  it("should save valid product and call required utilities", async () => {
    const products = [
      {
        itemId: "ebay001",
        title: "Test Product Men",
        image: { imageUrl: "http://example.com/image.jpg" },
        price: { value: "20", currency: "GBP" },
        availability: "IN_STOCK",
        itemWebUrl: "http://example.com/product",
      }
    ];

    priceUtils.getEbayProductPrice.mockResolvedValue({
      price: 20,
      priceUsd: 25,
      priceEur: 23
    });

    inferGender.mockReturnValue("male");

    // console.log("Mocked Product.upsert:", mockUpsert);
    // console.log("Test product:", products[0]);

    await saveEbayProductsToDB(products);

    // console.log("mockUpsert calls:", mockUpsert.mock.calls);

    expect(priceUtils.getEbayProductPrice).toHaveBeenCalled();
    expect(inferGender).toHaveBeenCalledWith("Test Product Men");
    expect(mockUpsert).toHaveBeenCalledTimes(1);

    const [upsertArgs, upsertOptions] = mockUpsert.mock.calls[0];
    expect(upsertArgs.externalId).toBe("ebay001");
    expect(upsertArgs.title).toBe("Test Product Men");
  });

  it("should skip invalid product with missing externalId", async () => {
    const invalidProducts = [
      {
        title: "Invalid Product",
        image: "http://example.com/image.jpg",
        price: { value: "20", currency: "GBP" },
        availability: "IN_STOCK",
        itemWebUrl: "http://example.com/product"
      }
    ];

    await saveEbayProductsToDB(invalidProducts);

    expect(mockUpsert).not.toHaveBeenCalled();
  });
});



// import { describe, it, expect, vi, beforeEach } from "vitest";
// import { saveEbayProductsToDB } from "../../../../utils/Ebay/saveEbayProductsToDB.js";
// import { mockDb, mockUpsert } from "../../../../__mocks__/mockDb.js";

// // Utilities
// import * as priceUtils from "../../../../utils/Ebay/getEbayProductPrice.js";
// import * as genderUtils from "../../../../utils/Ebay/inferGender.js";
// import * as currencyUtils from "../../../../utils/getCurrencyRates.js";

// // 🔁 Use same mock pattern as working test file
// vi.mock("../../../../models/index.js", () => ({
//   getDb: mockDb.getDb,
// }));

// vi.mock("../../../../utils/Ebay/getEbayProductPrice.js", () => ({
//   getEbayProductPrice: vi.fn(() => ({ price: 99.99, priceUsd: 109.99, priceEur: 89.99 }))
// }));

// vi.mock("../../../../utils/getCurrencyRates.js", () => ({
//   getCurrencyRates: vi.fn(() => ({ USD: 1.1, EUR: 0.9 }))
// }));

// vi.mock("../../../../utils/Ebay/inferGender.js", () => ({
//   inferGender: vi.fn(() => "Male")
// }));

// beforeEach(() => {
//   vi.clearAllMocks();
// });

// describe("saveEbayProductsToDB", () => {
//   it("should skip invalid product with missing externalId", async () => {
//     const products = [
//       {
//         title: "Missing ID",
//         imageUrl: "https://example.com/image.jpg",
//         price: { value: "10", currency: "GBP" },
//       },
//     ];

//     await saveEbayProductsToDB(products);
//     expect(mockUpsert).not.toHaveBeenCalled();
//   });

//   it("should save valid product and call required utilities", async () => {
//     const product = {
//       itemId: "abc123",
//       title: "Test Product Men",
//       image: "http://example.com/image.jpg",
//       price: { value: 100 },
//       availability: { shipToLocationAvailability: { quantity: 3 } },
//       seller: { username: "test_seller" }
//     };

//     await saveEbayProductsToDB([product]);

//     expect(priceUtils.getEbayProductPrice).toHaveBeenCalled();
//     expect(genderUtils.inferGender).toHaveBeenCalledWith("Test Product Men");
//     expect(mockUpsert).toHaveBeenCalledTimes(1);

//     const [upsertArgs] = mockUpsert.mock.calls[0];
//     expect(upsertArgs.externalId).toBe("abc123");
//     expect(upsertArgs.title).toBe("Test Product Men");
//     expect(upsertArgs.imageUrl).toBe("http://example.com/image.jpg");
//     expect(upsertArgs.price).toBe(99.99);
//     expect(upsertArgs.gender).toBe("Male");
//   });

// //   it("should skip product missing externalId", async () => {
// //     const product = {
// //       title: "No ID Product"
// //     };

// //     await saveEbayProductsToDB([product]);

// //     expect(mockUpsert).not.toHaveBeenCalled();
// //   });

//   it("should skip products that are missing required fields", async () => {
//     const products = [
//       {
//         externalId: "123",
//         // Missing title and imageUrl
//         price: { value: "10", currency: "GBP" },
//       },
//     ];

//     await saveEbayProductsToDB(products);
//     expect(mockUpsert).not.toHaveBeenCalled();
//   });

//   it("should not crash on empty input", async () => {
//     await expect(saveEbayProductsToDB([])).resolves.not.toThrow();
//     expect(mockUpsert).not.toHaveBeenCalled();
//   });
// });
