const express = require("express");
const router = express.Router();
const commentController = require("../controllers/commentController");
const { verifyToken } = require("../middleware/auth");

router.post("/", verifyToken, commentController.createComment);
router.get("/:reviewId", commentController.getComments);
router.delete("/:commentId", verifyToken, commentController.deleteComment);

module.exports = router;