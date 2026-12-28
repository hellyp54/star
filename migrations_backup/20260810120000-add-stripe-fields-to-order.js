'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('orders', 'stripeSessionId', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('orders', 'stripePaymentIntentId', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('orders', 'paymentStatus', {
      type: Sequelize.ENUM('pending', 'paid', 'failed'),
      defaultValue: 'pending',
    });
    await queryInterface.addColumn('orders', 'currency', {
      type: Sequelize.STRING,
      defaultValue: 'aud',
    });
    await queryInterface.addColumn('orders', 'totalAmount', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });
  },
  async down(queryInterface) {
    await queryInterface.removeColumn('orders', 'stripeSessionId');
    await queryInterface.removeColumn('orders', 'stripePaymentIntentId');
    await queryInterface.removeColumn('orders', 'paymentStatus');
    await queryInterface.removeColumn('orders', 'currency');
    await queryInterface.removeColumn('orders', 'totalAmount');
  },
};
