const reviewModel = require("../models/reviewModel");

function sendReviewError(res, error) {
  // P0001 is the code for the RAISE EXCEPTION messages in reviews.sql.
  if (error.code === "P0001") {
    return res.status(400).json({ success: false, message: error.message });
  }

  if (error.code === "22P02" || error.code === "22003") {
    return res.status(400).json({
      success: false,
      message: "Review IDs, product IDs and ratings must be valid integers."
    });
  }

  console.error(error);
  return res.status(500).json({ success: false, message: "Server error." });
}

async function createReview(req, res) {
  const { productId, rating, reviewText } = req.body;

  try {
    const reviewId = await reviewModel.createReview(
      req.user.id, productId, rating, reviewText
    );
    return res.status(201).json({ success: true, reviewId });
  } catch (error) {
    return sendReviewError(res, error);
  }
}

async function getReviews(req, res) {
  try {
    const reviews = await reviewModel.getReviews(req.user.id);
    return res.json({ success: true, reviews });
  } catch (error) {
    return sendReviewError(res, error);
  }
}

async function updateReview(req, res) {
  const { rating, reviewText } = req.body;

  try {
    const reviewId = await reviewModel.updateReview(
      req.user.id, req.params.id, rating, reviewText
    );
    return res.json({ success: true, reviewId });
  } catch (error) {
    return sendReviewError(res, error);
  }
}

async function deleteReview(req, res) {
  try {
    const reviewId = await reviewModel.deleteReview(req.user.id, req.params.id);
    return res.json({ success: true, reviewId });
  } catch (error) {
    return sendReviewError(res, error);
  }
}

module.exports = { createReview, getReviews, updateReview, deleteReview };