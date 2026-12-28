module.exports = {
  async up(queryInterface, T) {
    const timestamps = {
      createdAt: { type: T.DATE, allowNull: false },
      updatedAt: { type: T.DATE, allowNull: false }
    };
    await queryInterface.createTable('star_categories', {
      slug: { type: T.STRING(160), primaryKey: true },
      title: { type: T.STRING(255), allowNull: false },
      description: T.TEXT,
      subCategories: { type: T.JSON, allowNull: false },
      ...timestamps
    });
    await queryInterface.createTable('star_products', {
      slug: { type: T.STRING(160), primaryKey: true },
      sku: { type: T.STRING(100), allowNull: false, unique: true },
      name: { type: T.STRING(255), allowNull: false },
      categorySlug: {
        type: T.STRING(160), allowNull: false,
        references: { model: 'star_categories', key: 'slug' }
      },
      subCategorySlug: { type: T.STRING(160), allowNull: false },
      status: { type: T.STRING(30), allowNull: false, defaultValue: 'Active' },
      details: { type: T.JSON, allowNull: false },
      ...timestamps
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('star_products');
    await queryInterface.dropTable('star_categories');
  }
};
