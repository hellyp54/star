module.exports = {
  async up(queryInterface, T) {
    await queryInterface.createTable("orders", {
      id: {
        type: T.UUID,
        primaryKey: true,
        allowNull: false
      },

      orderNumber: {
        type: T.STRING(64),
        allowNull: false,
        unique: true
      },

      userId: {
        type: T.STRING(64),
        allowNull: true
      },

      orderDate: {
        type: T.DATEONLY,
        allowNull: false
      },

      customerName: {
        type: T.STRING(150),
        allowNull: false
      },

      customerEmail: {
        type: T.STRING(254),
        allowNull: false
      },

      customerPhone: T.STRING(40),
      companyName: T.STRING(200),
      shippingAddress: T.TEXT,
      billingAddress: T.TEXT,

      items: {
        type: T.JSON,
        allowNull: false
      },

      itemsSubTotal: {
        type: T.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0
      },

      setupFeesTotal: {
        type: T.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0
      },

      discountCode: T.STRING(20),

      discountAmount: {
        type: T.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0
      },

      shippingCost: {
        type: T.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0
      },

      taxAmount: {
        type: T.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0
      },

      totalAmount: {
        type: T.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0
      },

      currency: {
        type: T.STRING(3),
        allowNull: false,
        defaultValue: "AUD"
      },

      paymentMethod: T.STRING(50),

      paymentStatus: {
        type: T.STRING(30),
        allowNull: false,
        defaultValue: "Pending"
      },

      transactionId: T.STRING(150),
      stripeSessionId: T.STRING(150),
      stripePaymentIntentId: T.STRING(150),

      artworkStatus: {
        type: T.STRING(30),
        allowNull: false,
        defaultValue: "Not Required"
      },

      status: {
        type: T.STRING(40),
        allowNull: false,
        defaultValue: "Pending"
      },

      courierName: T.STRING(100),
      trackingNumber: T.STRING(100),
      dispatchedDate: T.DATEONLY,
      estimatedDeliveryDate: T.DATEONLY,

      customerNotes: T.TEXT,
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
    await queryInterface.dropTable("orders");
  }
};