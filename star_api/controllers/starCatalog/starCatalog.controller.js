const { Op } = require('sequelize');
const { db } = require('../../models');
const response = require('../../utils/api.response');

function serializeProduct(row) {
  const { details, ...product } = row.get({ plain: true });
  return { ...details, ...product };
}

exports.categories = async (req, res) => {
  const rows = await db.starCategory.findAll({ order: [['title', 'ASC']] });
  return response.OK({ res, data: rows });
};

exports.products = async (req, res) => {
  const { category, subCategory, search } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const where = { status: 'Active' };
  if (category && category !== 'all-products') where.categorySlug = String(category);
  if (subCategory) where.subCategorySlug = String(subCategory);
  if (search) where.name = { [Op.like]: `%${String(search)}%` };
  const { rows, count } = await db.starProduct.findAndCountAll({
    where, limit, offset: (page - 1) * limit, order: [['name', 'ASC'], ['slug', 'ASC']]
  });
  return response.OK({ res, data: { data: rows.map(serializeProduct), count, page, limit } });
};

exports.product = async (req, res) => {
  const row = await db.starProduct.findOne({
    where: { slug: req.params.slug, status: 'Active' }
  });
  if (!row) return response.NOT_FOUND({ res, message: 'Product not found' });
  return response.OK({ res, data: serializeProduct(row) });
};
