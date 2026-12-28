module.exports = (sequelize, DataTypes) => {
  return sequelize.define("order", {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },

    orderNumber: {
      type: DataTypes.STRING(64),
      allowNull: false,
      unique: true
    },

    userId: DataTypes.STRING(64),

    orderDate: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },

    customerName: {
      type: DataTypes.STRING(150),
      allowNull: false
    },

    customerEmail: {
      type: DataTypes.STRING(254),
      allowNull: false
    },

    customerPhone: DataTypes.STRING(40),
    companyName: DataTypes.STRING(200),
    shippingAddress: DataTypes.TEXT,
    billingAddress: DataTypes.TEXT,

    items: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: []
    },

    itemsSubTotal: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0
    },

    setupFeesTotal: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0
    },

    discountCode: DataTypes.STRING(20),

    discountAmount: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0
    },

    shippingCost: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0
    },

    taxAmount: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0
    },

    totalAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    },

    currency: {
      type: DataTypes.STRING(3),
      defaultValue: "AUD"
    },

    paymentMethod: DataTypes.STRING(50),

    paymentStatus: {
      type: DataTypes.STRING(30),
      defaultValue: "Pending"
    },

    transactionId: DataTypes.STRING(150),
    stripeSessionId: DataTypes.STRING(150),
    stripePaymentIntentId: DataTypes.STRING(150),

    artworkStatus: {
      type: DataTypes.STRING(30),
      defaultValue: "Not Required"
    },

    status: {
      type: DataTypes.STRING(40),
      defaultValue: "Pending"
    },

    courierName: DataTypes.STRING(100),
    trackingNumber: DataTypes.STRING(100),
    dispatchedDate: DataTypes.DATEONLY,
    estimatedDeliveryDate: DataTypes.DATEONLY,
    customerNotes: DataTypes.TEXT,
    adminNotes: DataTypes.TEXT
  }, {
    tableName: "orders",
    timestamps: true
  });
};