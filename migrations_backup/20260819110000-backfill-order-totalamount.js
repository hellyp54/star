'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  // totalAmount was added via 20260810120000-add-stripe-fields-to-order.js
  // with no default value, so every order placed before that migration ran
  // has totalAmount = NULL — invisible/undercounted anywhere that reads or
  // sums it (the admin order list's `|| 0` fallback, the Earnings graph).
  // Backfills it from each order's own line items, the same formula already
  // used by the dashboard-counts endpoint's totalSales calculation.
  async up(queryInterface) {
    await queryInterface.sequelize.query(`
      UPDATE orders o
      JOIN (
        SELECT orderId, SUM(qty * salesPrice) AS computedTotal
        FROM orderItems
        GROUP BY orderId
      ) totals ON totals.orderId = o.id
      SET o.totalAmount = totals.computedTotal
      WHERE o.totalAmount IS NULL
    `);
  },

  async down() {
    // Not reversible: we don't record which rows this migration touched,
    // so unsetting totalAmount here could wipe values that were already
    // correct.
  },
};
