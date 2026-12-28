'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Products', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
      },
      imageUrls: {
        type: Sequelize.JSON
      },
      productName: {
        type: Sequelize.STRING
      },
      productDescriptionEnglish: {
        type: Sequelize.TEXT
      },
      productDescriptionHindi: {
        type: Sequelize.TEXT
      },
      productDescriptionGujarati: {
        type: Sequelize.TEXT
      },
      mrp: {
        type: Sequelize.DECIMAL
      },
      salesPrice: {
        type: Sequelize.DECIMAL
      },
      weight: {
        type: Sequelize.DECIMAL
      },
      weightUnit: {
        type: Sequelize.STRING
      },
      inStock: {
        type: Sequelize.BOOLEAN
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Products');
  }
};