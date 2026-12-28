const { categories, products } = require('../json/star-catalog.json');

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    await queryInterface.bulkInsert('star_categories',
      Object.entries(categories).map(([slug, category]) => ({
        slug,
        title: category.title,
        description: category.description,
        subCategories: JSON.stringify(category.subCategories || []),
        createdAt: now,
        updatedAt: now
      }))
    );
    await queryInterface.bulkInsert('star_products', products.map(product => {
      const { slug, sku, name, categorySlug, subCategorySlug, ...details } = product;
      return {
        slug, sku, name, categorySlug, subCategorySlug, status: 'Active',
        details: JSON.stringify(details), createdAt: now, updatedAt: now
      };
    }));
  },
  async down(queryInterface) {
    await queryInterface.bulkDelete('star_products', {
      slug: products.map(product => product.slug)
    });
    await queryInterface.bulkDelete('star_categories', {
      slug: Object.keys(categories)
    });
  }
};
