const Joi = require("joi");
const { db } = require("../../models");
const response = require("../../utils/api.response");

const productSchema = Joi.object({
  slug: Joi.string().max(160)
    .pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  sku: Joi.string().max(100),
  name: Joi.string().max(255),
  categorySlug: Joi.string().max(160),
  subCategorySlug: Joi.string().max(160),
  status: Joi.string().valid("Active", "Draft", "Discontinued"),
  details: Joi.object({
    startingPrice: Joi.number().min(0).required(),
    moq: Joi.number().integer().min(1).required(),
    sizes: Joi.array().items(Joi.string()),
    colors: Joi.array().items(Joi.string()),
    image: Joi.string().allow(""),
    gallery: Joi.array().items(Joi.string()),
    description: Joi.string().allow(""),
    pricingTiers: Joi.array().items(
      Joi.object({
        qty: Joi.number().integer().min(1).required(),
        price: Joi.number().min(0).required()
      })
    ),
    brandingOptions: Joi.array().items(Joi.string())
  }).unknown(true)
});

async function validateCategory(categorySlug, subCategorySlug) {
  const category = await db.starCategory.findByPk(categorySlug);

  if (!category || categorySlug === "all-products") {
    return "Invalid category.";
  }

  const exists = category.subCategories.some(
    sub => sub.slug === subCategorySlug
  );

  return exists ? null : "Invalid subcategory.";
}

function serializeProduct(row) {
  const { details, ...product } = row.get({ plain: true });
  return { ...details, ...product };
}

exports.list = async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));

  const { rows, count } = await db.starProduct.findAndCountAll({
    limit,
    offset: (page - 1) * limit,
    order: [["name", "ASC"]]
  });

  return response.OK({
    res,
    data: {
      data: rows.map(serializeProduct),
      count,
      page,
      limit
    }
  });
};

exports.get = async (req, res) => {
  const product = await db.starProduct.findByPk(req.params.slug);

  if (!product) {
    return response.NOT_FOUND({ res, message: "Product not found" });
  }

  return response.OK({ res, data: serializeProduct(product) });
};

exports.create = async (req, res) => {
  const { error, value } = productSchema.fork(
    ["slug", "sku", "name", "categorySlug", "subCategorySlug", "details"],
    schema => schema.required()
  ).validate(req.body);

  if (error) {
    return response.BAD_REQUEST({ res, message: error.message });
  }

  const categoryError = await validateCategory(
    value.categorySlug,
    value.subCategorySlug
  );

  if (categoryError) {
    return response.BAD_REQUEST({ res, message: categoryError });
  }

  const existing = await db.starProduct.findOne({
    where: { sku: value.sku }
  });

  if (existing || await db.starProduct.findByPk(value.slug)) {
    return response.DUPLICATE_VALUE({
      res,
      message: "SKU or slug already exists"
    });
  }

  const product = await db.starProduct.create(value);

  return response.OK({
    res,
    message: "Product created",
    data: serializeProduct(product)
  });
};

exports.update = async (req, res) => {
  const product = await db.starProduct.findByPk(req.params.slug);

  if (!product) {
    return response.NOT_FOUND({ res, message: "Product not found" });
  }

  const { error, value } = productSchema
    .fork(["slug", "sku"], schema => schema.forbidden())
    .min(1)
    .validate(req.body);

  if (error) {
    return response.BAD_REQUEST({ res, message: error.message });
  }

  const categoryError = await validateCategory(
    value.categorySlug ?? product.categorySlug,
    value.subCategorySlug ?? product.subCategorySlug
  );

  if (categoryError) {
    return response.BAD_REQUEST({ res, message: categoryError });
  }

  await product.update(value);

  return response.OK({
    res,
    message: "Product updated",
    data: serializeProduct(product)
  });
};

exports.remove = async (req, res) => {
  const product = await db.starProduct.findByPk(req.params.slug);

  if (!product) {
    return response.NOT_FOUND({ res, message: "Product not found" });
  }

  await product.update({ status: "Discontinued" });

  return response.OK({
    res,
    message: "Product discontinued"
  });
};