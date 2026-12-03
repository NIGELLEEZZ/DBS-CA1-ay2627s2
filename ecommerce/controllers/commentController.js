const commentModel = require("../models/commentModel");

const createComment = async (req, res) => {
  try {
    const memberId = req.user.id || req.user.memberId;
    const { reviewId, commentText, parentCommentId } = req.body;

    await commentModel.createComment(
      reviewId,
      memberId,
      commentText,
      parentCommentId || null
    );
    res.status(201).json({ success: true, message: "Comment added successfully." });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const getComments = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const comments = await commentModel.getCommentsByReview(reviewId);
    res.status(200).json({ success: true, comments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const deleteComment = async (req, res) => {
  try {
    const memberId = req.user.id || req.user.memberId;
    const { commentId } = req.params;

    await commentModel.deleteComment(commentId, memberId);
    res.status(200).json({ success: true, message: "Comment deleted successfully." });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

module.exports = {
  createComment,
  getComments,
  deleteComment,
};