module.exports = {
  async up(queryInterface, T) {
    await queryInterface.createTable("offer_redemptions", {
      id: {
        type: T.UUID,
        primaryKey: true,
        allowNull: false
      },
      offerId: {
        type: T.UUID,
        allowNull: false,
        references: {
          model: "offers",
          key: "id"
        }
      },
      orderId: {
        type: T.STRING(64),
        allowNull: false,
        unique: true
      },
      code: {
        type: T.STRING(20),
        allowNull: false
      },
      discountAmount: {
        type: T.DECIMAL(12, 2),
        allowNull: false
      },
      createdAt: {
        type: T.DATE,
        allowNull: false
      },
      updatedAt: {
        type: T.DATE,
        allowNull: false
      }
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("offer_redemptions");
  }
};