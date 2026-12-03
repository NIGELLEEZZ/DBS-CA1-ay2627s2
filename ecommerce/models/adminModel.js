const db = require("../config/database");

const getSaleOrderSummary = async ({
  startDate = null,
  endDate = null,
  productType = null,
  gender = null,
  status = null,
  sortBy = "order_date_desc",
}) => {
  const result = await db.query(
    "SELECT * FROM get_sale_order_summary($1, $2, $3, $4, $5, $6)",
    [
      startDate || null,
      endDate || null,
      productType || null,
      gender || null,
      status || null,
      sortBy || "order_date_desc",
    ]
  );
  return result.rows;
};

module.exports = {
  getSaleOrderSummary,
};