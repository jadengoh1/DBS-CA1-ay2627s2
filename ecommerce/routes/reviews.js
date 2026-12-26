const express = require("express");
const { verifyToken } = require("../middleware/auth");
const reviewController = require("../controllers/reviewController");

const router = express.Router();

router.use(verifyToken);

router.post("/", reviewController.createReview);
router.get("/", reviewController.getReviews);
router.put("/:id", reviewController.updateReview);
router.delete("/:id", reviewController.deleteReview);

module.exports = router;