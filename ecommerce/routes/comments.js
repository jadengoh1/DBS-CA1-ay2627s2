const express = require("express");
const { verifyToken } = require("../middleware/auth");
const commentController = require("../controllers/commentController");

const router = express.Router();

router.use(verifyToken);

router.get("/review/:reviewId", commentController.getComments);
router.post("/review/:reviewId", commentController.createComment);
router.delete("/:commentId", commentController.deleteComment);

module.exports = router;