module.exports = {
  async up(queryInterface, T) {
    await queryInterface.createTable("quotes", {
      id: {
        type: T.STRING(64),
        primaryKey: true,
        allowNull: false
      },

      customerName: {
        type: T.STRING(150),
        allowNull: false
      },

      companyName: T.STRING(200),

      customerEmail: {
        type: T.STRING(254),
        allowNull: false
      },

      customerPhone: T.STRING(40),

      source: {
        type: T.STRING(50),
        allowNull: false
      },

      status: {
        type: T.STRING(40),
        allowNull: false,
        defaultValue: "New Request"
      },

      requestDate: {
        type: T.STRING(10),
        allowNull: false
      },

      deliveryDeadline: T.STRING(10),

      quoteValidUntil: T.STRING(10),

      deliveryPostcode: T.STRING(150),

      assignedTo: T.STRING(150),

      convertedOrderId: T.STRING(64),

      items: {
        type: T.JSON,
        allowNull: false
      },

      artworkFiles: {
        type: T.JSON,
        allowNull: false
      },

      discountAmount: {
        type: T.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0
      },

      shippingEstimate: {
        type: T.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0
      },

      customerNotes: T.TEXT,
      quoteTerms: T.TEXT,
      adminNotes: T.TEXT,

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
    await queryInterface.dropTable("quotes");
  }
};