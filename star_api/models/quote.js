module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    "quote",
    {
      id: {
        type: DataTypes.STRING(64),
        primaryKey: true,
        allowNull: false
      },

      customerName: {
        type: DataTypes.STRING(150),
        allowNull: false
      },

      companyName: DataTypes.STRING(200),

      customerEmail: {
        type: DataTypes.STRING(254),
        allowNull: false
      },

      customerPhone: DataTypes.STRING(40),

      source: {
        type: DataTypes.STRING(50),
        allowNull: false
      },

      status: {
        type: DataTypes.STRING(40),
        allowNull: false,
        defaultValue: "New Request"
      },

      requestDate: {
        type: DataTypes.STRING(10),
        allowNull: false
      },

      deliveryDeadline: DataTypes.STRING(10),
      quoteValidUntil: DataTypes.STRING(10),
      deliveryPostcode: DataTypes.STRING(150),
      assignedTo: DataTypes.STRING(150),
      convertedOrderId: DataTypes.STRING(64),

      items: {
        type: DataTypes.JSON,
        allowNull: false,
        defaultValue: []
      },

      artworkFiles: {
        type: DataTypes.JSON,
        allowNull: false,
        defaultValue: []
      },

      discountAmount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0
      },

      shippingEstimate: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0
      },

      customerNotes: DataTypes.TEXT,
      quoteTerms: DataTypes.TEXT,
      adminNotes: DataTypes.TEXT
    },
    {
      tableName: "quotes",
      timestamps: true
    }
  );
};