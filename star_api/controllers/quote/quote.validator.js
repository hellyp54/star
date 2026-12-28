const Joi = require("joi");

const QUOTE_STATUSES = [
  "New Request",
  "Pricing Prepared",
  "Quote Sent",
  "Approved",
  "Converted to Order",
  "Declined",
  "Expired"
];

const QUOTE_SOURCES = [
  "Cart Email Quote",
  "Product Page Quote",
  "Direct Phone / Email",
  "Admin Created"
];

const moneySchema = Joi.number()
  .min(0)
  .max(9999999999.99)
  .precision(2);

// DD/MM/YYYY
const dateSchema = Joi.string()
  .pattern(/^\d{2}\/\d{2}\/\d{4}$/)
  .messages({
    "string.pattern.base": "Date must use DD/MM/YYYY format."
  });

const quoteItemSchema = Joi.object({
  productName: Joi.string().trim().max(255).required(),

  sku: Joi.string().trim().max(100).allow(""),

  qty: Joi.number().integer().min(1).required(),

  colour: Joi.string().max(100).allow(""),

  decoration: Joi.string().max(200).allow(""),

  unitPrice: moneySchema.required(),

  setupFee: moneySchema
});

// Optional customer artwork reference
const artworkSchema = Joi.object({
  name: Joi.string().max(255).required(),

  url: Joi.string().required()
});

const quoteSchema = Joi.object({
  customerName: Joi.string().trim().max(150).required(),

  companyName: Joi.string().trim().max(200).allow(""),

  customerEmail: Joi.string().trim().email().max(254).required(),

  customerPhone: Joi.string().max(40).allow(""),

  source: Joi.string().valid(...QUOTE_SOURCES).required(),

  status: Joi.string().valid(...QUOTE_STATUSES),

  requestDate: dateSchema.required(),

  deliveryDeadline: dateSchema.allow(""),

  quoteValidUntil: dateSchema.allow(""),

  deliveryPostcode: Joi.string().max(150).allow(""),

  assignedTo: Joi.string().max(150).allow(""),

  convertedOrderId: Joi.string().max(64).allow(""),

  items: Joi.array()
    .items(quoteItemSchema)
    .min(1)
    .required(),

  artworkFiles: Joi.array()
    .items(artworkSchema),

  discountAmount: moneySchema,

  shippingEstimate: moneySchema,

  customerNotes: Joi.string().allow(""),

  quoteTerms: Joi.string().allow(""),

  adminNotes: Joi.string().allow("")
});

// POST validation
const createQuoteSchema = quoteSchema;

// PATCH validation
const updateQuoteSchema = quoteSchema
  .fork(
    [
      "customerName",
      "customerEmail",
      "source",
      "requestDate",
      "items"
    ],
    schema => schema.optional()
  )
  .min(1);

module.exports = {
  createQuoteSchema,
  updateQuoteSchema
};