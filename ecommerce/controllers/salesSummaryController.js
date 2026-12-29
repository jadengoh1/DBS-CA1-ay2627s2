const salesSummaryModel = require("../models/salesSummaryModel");

async function getSalesSummary(req, res) {
  const { startDate, endDate, productType, gender, sortBy } = req.query;

  try {
    const rows = await salesSummaryModel.getSalesSummary({
      startDate: startDate || null,
      endDate: endDate || null,
      productType: productType || null,
      gender: gender || null,
      sortBy: sortBy || "units_sold"
    });

    return res.json({ success: true, rows });
  } catch (error) {
    if (error.code === "P0001") {
      return res.status(400).json({ success: false, message: error.message });
    }

    if (error.code === "22007" || error.code === "22008") {
      return res.status(400).json({
        success: false,
        message: "Enter valid start and end dates."
      });
    }

    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Could not load the sales summary."
    });
  }
}

module.exports = { getSalesSummary };