'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('banners', 'bannerFor', {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: 'user',
    });
  },
  async down(queryInterface) {
    await queryInterface.removeColumn('banners', 'bannerFor');
  },
};
