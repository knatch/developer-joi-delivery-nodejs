const cartService = require("./cartService");
const userService = require("./userService");
const productService = require("./productService");

jest.mock("./userService");
jest.mock("./productService");

const USER_ID = "user101";
const PRODUCT_ID = "grocery101";
const OUTLET_ID = "store101";

describe("cartService", () => {
  beforeEach(() => {
    cartService.userCarts = new Map();
    jest.resetAllMocks();

    userService.fetchUserById.mockReturnValue({ userId: USER_ID });
    productService.getProduct.mockReturnValue({
      productId: PRODUCT_ID,
      outletId: OUTLET_ID,
      sellingPrice: 10,
      availableStock: 100,
    });
    cartService.userCarts.set(USER_ID, { products: [] });
  });

  describe("upsertCartItem", () => {
    it("merges quantity when product already in cart", () => {
      cartService.userCarts.set(USER_ID, {
        products: [
          { productId: PRODUCT_ID, outletId: OUTLET_ID, sellingPrice: 10, quantity: 1 },
        ],
      });

      const updatedCart = cartService.upsertCartItem({
        userId: USER_ID,
        productId: PRODUCT_ID,
        outletId: OUTLET_ID,
        quantity: 3,
      });

      expect(updatedCart.products).toHaveLength(1);
      expect(updatedCart.products[0]).toEqual(
        expect.objectContaining({
          productId: PRODUCT_ID,
          outletId: OUTLET_ID,
          quantity: 4,
        })
      );
    });

    it("adds new line when product not yet in cart", () => {
      const updatedCart = cartService.upsertCartItem({
        userId: USER_ID,
        productId: PRODUCT_ID,
        outletId: OUTLET_ID,
        quantity: 2,
      });

      expect(updatedCart.products).toHaveLength(1);
      expect(updatedCart.products[0]).toEqual(
        expect.objectContaining({
          productId: PRODUCT_ID,
          outletId: OUTLET_ID,
          quantity: 2,
        })
      );
    });

    it.each([0, -2])("rejects invalid quantity (%i)", (quantity) => {
      expect(() => cartService.upsertCartItem({
        userId: USER_ID,
        productId: PRODUCT_ID,
        outletId: OUTLET_ID,
        quantity,
      })).toThrow('Invalid quantity');
    });

    it("rejects when merged quantity exceeds available stock", () => {
      productService.getProduct.mockReturnValue({
        productId: PRODUCT_ID,
        outletId: OUTLET_ID,
        sellingPrice: 10,
        availableStock: 5,
      });
      cartService.userCarts.set(USER_ID, {
        products: [
          { productId: PRODUCT_ID, outletId: OUTLET_ID, sellingPrice: 10, quantity: 3 },
        ],
      });

      expect(() => cartService.upsertCartItem({
        userId: USER_ID,
        productId: PRODUCT_ID,
        outletId: OUTLET_ID,
        quantity: 3,
      })).toThrow('Requested quantity exceeds available stock');
    });

    it("calculates line totalPrice and cart grandPrice with discount", () => {
      productService.getProduct.mockReturnValue({
        productId: PRODUCT_ID,
        outletId: OUTLET_ID,
        sellingPrice: 10,
        availableStock: 100,
        discount: 0.2,
      });

      const result = cartService.upsertCartItem({
        userId: USER_ID,
        productId: PRODUCT_ID,
        outletId: OUTLET_ID,
        quantity: 2,
      });

      expect(result.products[0].totalPrice).toBe(16);
      expect(result.grandPrice).toBe(16);
    });
  });
});
