const Joi = require("joi");

const DISCOUNT_TYPES = ["percentage", "flat"];

const OFFER_STATUSES = [
  "Active",
  "Scheduled",
  "Inactive"
];

const moneySchema = Joi.number()
  .min(0)
  .max(9999999999.99)
  .precision(2);

const dateSchema = Joi.string()
  .pattern(/^\d{4}-\d{2}-\d{2}$/)
  .custom((value, helpers) => {
    const date = new Date(`${value}T00:00:00Z`);

    if (
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== value
    ) {
      return helpers.error("date.invalid");
    }

    return value;
  });

const offerSchema = Joi.object({
  title: Joi.string()
    .trim()
    .min(3)
    .max(255)
    .required(),

  code: Joi.string()
    .trim()
    .uppercase()
    .pattern(/^[A-Z0-9_-]{3,20}$/)
    .required(),

  discountType: Joi.string()
    .valid(...DISCOUNT_TYPES)
    .required(),

  discountValue: moneySchema
    .greater(0)
    .required(),

  minOrderValue: moneySchema,

  maxDiscount: moneySchema
    .greater(0)
    .allow(null),

  usageLimit: Joi.number()
    .integer()
    .min(1)
    .allow(null),

  category: Joi.string()
    .trim()
    .max(255)
    .required(),

  startDate: dateSchema.required(),

  endDate: dateSchema.required(),

  status: Joi.string()
    .valid(...OFFER_STATUSES),

  description: Joi.string()
    .allow("", null)
}).custom((value, helpers) => {
  if (
    value.discountType === "percentage" &&
    value.discountValue > 100
  ) {
    return helpers.error("offer.percentage");
  }

  if (value.endDate < value.startDate) {
    return helpers.error("offer.dateRange");
  }

  return value;
}).messages({
  "offer.percentage":
    "Percentage discount cannot exceed 100%.",

  "offer.dateRange":
    "End date must be on or after the start date.",

  "date.invalid":
    "Please provide a valid date."
});

const createOfferSchema = offerSchema;

const updateOfferSchema = Joi.object({
  title: Joi.string().trim().min(3).max(255),

  code: Joi.string()
    .trim()
    .uppercase()
    .pattern(/^[A-Z0-9_-]{3,20}$/),

  discountType: Joi.string().valid(...DISCOUNT_TYPES),

  discountValue: moneySchema.greater(0),

  minOrderValue: moneySchema,

  maxDiscount: moneySchema.greater(0).allow(null),

  usageLimit: Joi.number().integer().min(1).allow(null),

  category: Joi.string().trim().max(255),

  startDate: dateSchema,

  endDate: dateSchema,

  status: Joi.string().valid(...OFFER_STATUSES),

  description: Joi.string().allow("", null)
}).min(1);

module.exports = {
  createOfferSchema,
  updateOfferSchema
};