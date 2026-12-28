const productModel = require("../models/productModel");

const getAllProducts = async (req, res) => {
  try {
    const products = await productModel.getAllProducts();
    res.json({ success: true, products });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error." });
  }
};

const getProductById = async (req, res) => {
  try {
    const { product, reviews } = await productModel.getProductWithReviews(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found." });
    }

    return res.json({ success: true, product, reviews });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Could not load the product." });
  }
};

module.exports = { getAllProducts, getProductById };