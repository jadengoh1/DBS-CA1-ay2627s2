const { query } = require("../config/database");

async function getSalesSummary({ startDate, endDate, productType, gender, sortBy }) {
  const result = await query(
    `SELECT *
     FROM public.get_sale_order_summary(
       $1::date, $2::date, $3::text, $4::text, $5::text
     )`,
    [startDate, endDate, productType, gender, sortBy]
  );

  return result.rows;
}

module.exports = { getSalesSummary };