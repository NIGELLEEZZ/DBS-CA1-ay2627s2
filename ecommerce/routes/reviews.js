const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController");
const { verifyToken } = require("../middleware/auth");

router.post("/", verifyToken, reviewController.createReview);
router.get("/", verifyToken, reviewController.getReviews);
router.put("/:reviewId", verifyToken, reviewController.updateReview);
router.delete("/:reviewId", verifyToken, reviewController.deleteReview);
router.get("/product/:productId", reviewController.getReviewsByProduct);

module.exports = router;