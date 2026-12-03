const db = require("../config/database");

const createComment = async (reviewId, memberId, commentText, parentCommentId = null) => {
  await db.query("CALL create_comment($1, $2, $3, $4)", [
    reviewId,
    memberId,
    commentText,
    parentCommentId,
  ]);
};

const getCommentsByReview = async (reviewId) => {
  const result = await db.query("SELECT * FROM get_comments($1)", [reviewId]);
  return result.rows;
};

const deleteComment = async (commentId, memberId) => {
  await db.query("CALL delete_comment($1, $2)", [commentId, memberId]);
};

module.exports = {
  createComment,
  getCommentsByReview,
  deleteComment,
};