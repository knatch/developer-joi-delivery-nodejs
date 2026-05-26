const cartController = require("./cartController");
const { InvalidQuantityError, StockExceededError } = require("../errors");

jest.mock("../services/cartService");

describe("CartController", () => {
  let mockReq;
  let mockRes;
  let mockNext;

  beforeEach(() => {
    jest.clearAllMocks();

    mockReq = {
      body: {},
      query: {},
    };

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    mockNext = jest.fn();
  });

  describe("addProductToCart", () => {
    it("shouldAddTheRequestedProductToTheCart", () => {
      const addProductRequest = {
        userId: "user101",
        productId: "grocery101",
        outletId: "store101",
        quantity: 2,
      };

      mockReq.body = addProductRequest;

      const expectedResult = {
        cart: { products: [] },
        product: { productId: "grocery101", name: "Organic Bananas" },
        sellingPrice: 3.49,
      };

      const cartService = require("../services/cartService");
      cartService.addProductToCartForUser.mockReturnValue(expectedResult);

      cartController.addProductToCart(mockReq, mockRes);

      expect(cartService.addProductToCartForUser).toHaveBeenCalledWith(
        addProductRequest
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(expectedResult);
    });
  });

  describe("upsertCartItem", () => {
    it("shouldUpsertItemAndReturn200WithCart", () => {
      const upsertRequest = {
        userId: "user101",
        productId: "grocery101",
        outletId: "store101",
        quantity: 3,
      };
      mockReq.body = upsertRequest;

      const expectedCart = {
        products: [
          { productId: "grocery101", outletId: "store101", quantity: 3, totalPrice: 30 },
        ],
        grandPrice: 30,
      };

      const cartService = require("../services/cartService");
      cartService.upsertCartItem.mockReturnValue(expectedCart);

      cartController.upsertCartItem(mockReq, mockRes, mockNext);

      expect(cartService.upsertCartItem).toHaveBeenCalledWith(upsertRequest);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(expectedCart);
      expect(mockNext).not.toHaveBeenCalled();
    });

    it("shouldReturn400WhenInvalidQuantityError", () => {
      const upsertRequest = {
        userId: "user101",
        productId: "grocery101",
        outletId: "store101",
        quantity: 0,
      };

      mockReq.body = upsertRequest;

      const cartService = require("../services/cartService");
      cartService.upsertCartItem.mockImplementation(() => {
        throw new InvalidQuantityError();
      });

      cartController.upsertCartItem(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Invalid quantity" });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it("shouldReturn400WhenStockExceededError", () => {
      const upsertRequest = {
        userId: "user101",
        productId: "grocery101",
        outletId: "store101",
        quantity: 999,
      };

      mockReq.body = upsertRequest;

      const cartService = require("../services/cartService");
      cartService.upsertCartItem.mockImplementation(() => {
        throw new StockExceededError();
      });

      cartController.upsertCartItem(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: "Requested quantity exceeds available stock",
      });
      expect(mockNext).not.toHaveBeenCalled();
    });
  });

  describe("viewCart", () => {
    it("shouldReturnTheCart", () => {
      const userId = "user101";
      mockReq.query = { userId };

      const expectedCart = {
        cartId: "cart101",
        userId: "user101",
        products: [
          { productId: "grocery101", name: "Organic Bananas", quantity: 2 },
        ],
        total: 6.98,
      };

      const cartService = require("../services/cartService");
      cartService.getCartForUser.mockReturnValue(expectedCart);

      cartController.viewCart(mockReq, mockRes);

      expect(cartService.getCartForUser).toHaveBeenCalledWith(userId);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(expectedCart);
    });
  });
});
