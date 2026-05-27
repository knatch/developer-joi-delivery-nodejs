const userService = require("./userService");
const productService = require("./productService");
const { InvalidQuantityError, StockExceededError } = require("../errors");

const cartService = {
  userCarts: new Map(),

  addProductToCartForUser(addProductRequest) {
    const user = userService.fetchUserById(addProductRequest.userId);

    const cart = this.fetchCartForUser(user);
    const product = productService.getProduct(
      addProductRequest.productId,
      addProductRequest.outletId
    );
    cart.products.push(product);
    return {
      cart: cart,
      product: product,
      sellingPrice: product.sellingPrice,
    };
  },

  upsertCartItem(newCart) {
    const { userId, outletId, productId, quantity } = newCart;
    if (quantity <= 0) {
      throw new InvalidQuantityError();
    }

    const existingCart = this.getCartForUser(userId);
    const { products } = existingCart;
    const match = products.find(
      (product) => product.productId === productId && product.outletId === outletId
    );
    const product = productService.getProduct(productId, outletId);
    const mergedQuantity = (match ? match.quantity : 0) + quantity;

    if (product.availableStock < mergedQuantity) {
      throw new StockExceededError();
    }

    if (match) {
      match.quantity = mergedQuantity;
    } else {
      products.push({ ...product, outletId, quantity: mergedQuantity });
    }

    this.recalculateCartTotals(existingCart);

    return existingCart;
  },

  recalculateCartTotals(cart) {
    cart.products.forEach((p) => {
      p.totalPrice = p.quantity * p.sellingPrice * (1 - (p.discount ?? 0));
    });
    cart.grandPrice = cart.products.reduce((sum, p) => sum + p.totalPrice, 0);
  },

  getCartForUser(userId) {
    const user = userService.fetchUserById(userId);
    return this.fetchCartForUser(user);
  },

  fetchCartForUser(user) {
    return this.userCarts.get(user.userId);
  },
};

module.exports = cartService;
