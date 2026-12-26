const { query } = require("../config/database");

const createReview = async (memberId, productId, rating, reviewText) => {
  const result = await query(
    "SELECT public.create_review($1, $2, $3, $4) AS review_id",
    [memberId, productId, rating, reviewText]
  );
  return result.rows[0].review_id;
};

const getReviews = async (memberId) => {
  const result = await query(
    "SELECT * FROM public.get_reviews($1)",
    [memberId]
  );
  return result.rows;
};

const updateReview = async (memberId, reviewId, rating, reviewText) => {
  const result = await query(
    "SELECT public.update_review($1, $2, $3, $4) AS review_id",
    [memberId, reviewId, rating, reviewText]
  );
  return result.rows[0].review_id;
};

const deleteReview = async (memberId, reviewId) => {
  const result = await query(
    "SELECT public.delete_review($1, $2) AS review_id",
    [memberId, reviewId]
  );
  return result.rows[0].review_id;
};

module.exports = { createReview, getReviews, updateReview, deleteReview };