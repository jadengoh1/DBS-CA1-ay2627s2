const commentModel = require("../models/commentModel");

function sendCommentError(res, error) {
  if (error.code === "P0001") {
    return res.status(400).json({ success: false, message: error.message });
  }

  if (error.code === "22P02" || error.code === "22003") {
    return res.status(400).json({
      success: false,
      message: "Review and comment IDs must be valid integers."
    });
  }

  console.error(error);
  return res.status(500).json({ success: false, message: "Server error." });
}

async function getComments(req, res) {
  try {
    const comments = await commentModel.getComments(req.params.reviewId);
    return res.json({ success: true, comments });
  } catch (error) {
    return sendCommentError(res, error);
  }
}

async function createComment(req, res) {
  const { commentText, parentCommentId } = req.body ?? {};

  try {
    const commentId = await commentModel.createComment(
      req.user.id,
      req.params.reviewId,
      commentText,
      parentCommentId
    );
    return res.status(201).json({ success: true, commentId });
  } catch (error) {
    return sendCommentError(res, error);
  }
}

async function deleteComment(req, res) {
  try {
    await commentModel.deleteComment(req.user.id, req.params.commentId);
    return res.json({ success: true });
  } catch (error) {
    return sendCommentError(res, error);
  }
}

module.exports = { getComments, createComment, deleteComment };