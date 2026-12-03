const adminModel = require("../models/adminModel");

const getSaleOrderSummary = async (req, res) => {
  try {
    const { startDate, endDate, productType, gender, status, sortBy } = req.query;

    const summary = await adminModel.getSaleOrderSummary({
      startDate,
      endDate,
      productType,
      gender,
      status,
      sortBy,
    });

    res.status(200).json({ success: true, summary });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getSaleOrderSummary,
};