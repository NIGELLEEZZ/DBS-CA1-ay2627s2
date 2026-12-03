const db = require("../config/database");

const createReview = async (memberId, productId, rating, reviewText) => {
  await db.query("CALL create_review($1, $2, $3, $4)", [
    memberId,
    productId,
    rating,
    reviewText,
  ]);
};

const getReviewsByMember = async (memberId) => {
  const result = await db.query("SELECT * FROM get_reviews($1)", [memberId]);
  return result.rows;
};

const updateReview = async (reviewId, memberId, rating, reviewText) => {
  await db.query("CALL update_review($1, $2, $3, $4)", [
    reviewId,
    memberId,
    rating,
    reviewText,
  ]);
};

const deleteReview = async (reviewId, memberId) => {
  await db.query("CALL delete_review($1, $2)", [reviewId, memberId]);
};

module.exports = {
  createReview,
  getReviewsByMember,
  updateReview,
  deleteReview,
};


const getReviewsByProduct = async (productId) => {
  const result = await db.query(
    `SELECT r.id AS review_id, r.rating, r.review_text, r.created_at, m.username
     FROM review r
     JOIN member m ON r.member_id = m.id
     WHERE r.product_id = $1
     ORDER BY r.created_at DESC`,
    [productId]
  );
  return result.rows;
};