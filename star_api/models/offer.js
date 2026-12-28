module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    "offer",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },

      title: {
        type: DataTypes.STRING(255),
        allowNull: false
      },

      code: {
        type: DataTypes.STRING(20),
        allowNull: false,
        unique: true
      },

      discountType: {
        type: DataTypes.STRING(20),
        allowNull: false
      },

      discountValue: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false
      },

      minOrderValue: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0
      },

      maxDiscount: DataTypes.DECIMAL(12, 2),

      usageLimit: DataTypes.INTEGER,

      usedCount: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
      },

      category: {
        type: DataTypes.STRING(255),
        allowNull: false
      },

      startDate: {
        type: DataTypes.DATEONLY,
        allowNull: false
      },

      endDate: {
        type: DataTypes.DATEONLY,
        allowNull: false
      },

      status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "Active"
      },

      description: DataTypes.TEXT
    },
    {
      tableName: "offers",
      timestamps: true
    }
  );
};