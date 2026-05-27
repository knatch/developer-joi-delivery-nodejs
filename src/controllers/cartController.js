const cartService = require("../services/cartService");
const { InvalidQuantityError, StockExceededError } = require("../errors");

const cartController = {
  addProductToCart(req, res) {
    const result = cartService.addProductToCartForUser(req.body);
    res.status(200).json(result);
  },

  viewCart(req, res) {
    const cart = cartService.getCartForUser(req.query.userId);
    res.status(200).json(cart);
  },

  upsertCartItem(req, res, next) {
    try {
      const cart = cartService.upsertCartItem(req.body);
      res.status(200).json(cart);
    } catch (err) {
      if (err instanceof InvalidQuantityError || err instanceof StockExceededError) {
        res.status(400).json({ error: err.message });
        return;
      }
      next(err);
    }
  },
};

module.exports = cartController;
