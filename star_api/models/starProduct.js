module.exports = (sequelize, DataTypes) => {
  const Product = sequelize.define('starProduct', {
    slug: { type: DataTypes.STRING(160), primaryKey: true },
    sku: { type: DataTypes.STRING(100), unique: true, allowNull: false },
    name: { type: DataTypes.STRING(255), allowNull: false },
    categorySlug: { type: DataTypes.STRING(160), allowNull: false },
    subCategorySlug: { type: DataTypes.STRING(160), allowNull: false },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'Active' },
    details: { type: DataTypes.JSON, allowNull: false }
  }, { tableName: 'star_products' });
  Product.associate = db => Product.belongsTo(db.starCategory, {
    foreignKey: 'categorySlug', targetKey: 'slug', as: 'category'
  });
  return Product;
};
