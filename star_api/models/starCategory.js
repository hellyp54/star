module.exports = (sequelize, DataTypes) => sequelize.define('starCategory', {
  slug: { type: DataTypes.STRING(160), primaryKey: true },
  title: { type: DataTypes.STRING(255), allowNull: false },
  description: DataTypes.TEXT,
  subCategories: { type: DataTypes.JSON, allowNull: false, defaultValue: [] }
}, { tableName: 'star_categories' });
