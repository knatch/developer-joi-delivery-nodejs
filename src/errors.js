class InvalidQuantityError extends Error {
  constructor(message = "Invalid quantity") {
    super(message);
    this.name = "InvalidQuantityError";
  }
}

class StockExceededError extends Error {
  constructor(message = "Requested quantity exceeds available stock") {
    super(message);
    this.name = "StockExceededError";
  }
}

module.exports = {
  InvalidQuantityError,
  StockExceededError,
};
