const { query } = require("../config/database");

const getComments = async (reviewId) => {
  const result = await query(
    "SELECT * FROM public.get_comments($1)",
    [reviewId]
  );
  return result.rows;
};

const createComment = async (memberId, reviewId, commentText, parentCommentId = null) => {
  const result = await query(
    `SELECT public.create_comment($1, $2, $3, $4) AS "commentId"`,
    [memberId, reviewId, commentText, parentCommentId]
  );
  return result.rows[0].commentId;
};

const deleteComment = async (memberId, commentId) => {
  await query("SELECT public.delete_comment($1, $2)", [memberId, commentId]);
};

module.exports = { getComments, createComment, deleteComment };