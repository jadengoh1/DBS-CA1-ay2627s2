const express = require("express");
const { verifyToken, verifyAdmin } = require("../middleware/auth");
const { getSalesSummary } = require("../controllers/salesSummaryController");

const router = express.Router();

router.get("/", verifyToken, verifyAdmin, getSalesSummary);

module.exports = router;