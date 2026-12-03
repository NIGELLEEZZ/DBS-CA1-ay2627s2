const reviewModel = require("../models/reviewModel");

const createReview = async (req, res) => {
  try {
    const memberId = req.user.id || req.user.memberId;
    const { productId, rating, reviewText } = req.body;

    await reviewModel.createReview(memberId, productId, rating, reviewText);
    res.status(201).json({ success: true, message: "Review created successfully." });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const getReviews = async (req, res) => {
  try {
    const memberId = req.user.id || req.user.memberId;
    const reviews = await reviewModel.getReviewsByMember(memberId);
    res.status(200).json({ success: true, reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getReviewsByProduct = async (req, res) => {
  try {
    const reviews = await reviewModel.getReviewsByProduct(req.params.productId);
    res.status(200).json({ success: true, reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateReview = async (req, res) => {
  try {
    const memberId = req.user.id || req.user.memberId;
    const { reviewId } = req.params;
    const { rating, reviewText } = req.body;

    await reviewModel.updateReview(reviewId, memberId, rating, reviewText);
    res.status(200).json({ success: true, message: "Review updated successfully." });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const deleteReview = async (req, res) => {
  try {
    const memberId = req.user.id || req.user.memberId;
    const { reviewId } = req.params;

    await reviewModel.deleteReview(reviewId, memberId);
    res.status(200).json({ success: true, message: "Review deleted successfully." });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

module.exports = {
  createReview,
  getReviews,
  getReviewsByProduct,
  updateReview,
  deleteReview,
};