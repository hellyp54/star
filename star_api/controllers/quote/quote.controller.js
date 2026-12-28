const { randomUUID } = require("crypto");
const { db } = require("../../models");
const { Op } = require("sequelize");
const response = require("../../utils/api.response");
const messages = require("../../json/message.json");

const {
  createQuoteSchema,
  updateQuoteSchema
} = require("./quote.validator");

// Convert monetary values to cents
function toCents(value) {
  return Math.round(Number(value || 0) * 100);
}

// Calculate quote totals
function calculateTotals(quote) {
  const items = quote.items || [];

  const totalUnits = items.reduce(
    (sum, item) => sum + Number(item.qty || 0),
    0
  );

  const subtotalCents = items.reduce(
    (sum, item) =>
      sum + Number(item.qty || 0) * toCents(item.unitPrice),
    0
  );

  const setupCents = items.reduce(
    (sum, item) => sum + toCents(item.setupFee),
    0
  );

  const discountCents = toCents(quote.discountAmount);
  const shippingCents = toCents(quote.shippingEstimate);

  const beforeTaxCents = Math.max(
    0,
    subtotalCents + setupCents - discountCents + shippingCents
  );

  const gstCents = Math.round(beforeTaxCents * 0.1);

  return {
    totalUnits,
    itemsSubTotal: subtotalCents / 100,
    setupFeesTotal: setupCents / 100,
    gstAmount: gstCents / 100,
    grandTotal: (beforeTaxCents + gstCents) / 100
  };
}

// Format database record for frontend
function serializeQuote(record) {
  const quote = record.get({ plain: true });

  quote.discountAmount = Number(quote.discountAmount || 0);
  quote.shippingEstimate = Number(quote.shippingEstimate || 0);

  return {
    ...quote,
    ...calculateTotals(quote)
  };
}

// GET all quotes
exports.list = async (req, res) => {
  const { search, status, source, assignedTo } = req.query;

  const where = {};

  if (typeof search === "string" && search.trim()) {
    const keyword = search.trim();

    where[Op.or] = [
      { id: { [Op.like]: `%${keyword}%` } },
      { customerName: { [Op.like]: `%${keyword}%` } },
      { companyName: { [Op.like]: `%${keyword}%` } },
      { customerEmail: { [Op.like]: `%${keyword}%` } },
      { customerPhone: { [Op.like]: `%${keyword}%` } },
      { deliveryPostcode: { [Op.like]: `%${keyword}%` } }
    ];
  }

  const statuses = [
    "New Request",
    "Pricing Prepared",
    "Quote Sent",
    "Approved",
    "Converted to Order",
    "Declined",
    "Expired"
  ];

  const sources = [
    "Cart Email Quote",
    "Product Page Quote",
    "Direct Phone / Email",
    "Admin Created"
  ];

  if (statuses.includes(status)) {
    where.status = status;
  }

  if (sources.includes(source)) {
    where.source = source;
  }

  if (typeof assignedTo === "string" && assignedTo.trim()) {
    where.assignedTo = {
      [Op.like]: `%${assignedTo.trim()}%`
    };
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
    100,
    Math.max(1, parseInt(req.query.limit, 10) || 20)
  );

  const allowedSortFields = [
    "createdAt",
    "customerName",
    "companyName",
    "status",
    "requestDate",
    "updatedAt"
  ];

  const sortBy = allowedSortFields.includes(req.query.sortBy)
    ? req.query.sortBy
    : "createdAt";

  const sortOrder = req.query.sortOrder === "ASC"
    ? "ASC"
    : "DESC";

  const { count, rows } = await db.quote.findAndCountAll({
    where,
    limit,
    offset: (page - 1) * limit,
    order: [
      [sortBy, sortOrder],
      ["id", "ASC"]
    ]
  });

  return res.status(200).json({
    success: true,
    messages: messages.QUOTES_FETCHED,
    count,
    page,
    limit,
    totalPages: Math.ceil(count / limit),
    payload: rows.map(serializeQuote)
  });
};

// GET quote by ID
exports.get = async (req, res) => {
  const quote = await db.quote.findByPk(req.params.id);

  if (!quote) {
    return response.NOT_FOUND({
      res,
      message: 	messages.QUOTE_NOT_FOUND
    });
  }

  return response.OK({
    res,
    message: 	messages.QUOTE_FETCHED,
    data: serializeQuote(quote)
  });
};

// CREATE quote
exports.create = async (req, res) => {
  const { error, value } = createQuoteSchema.validate(req.body, {
    abortEarly: false
  });

  if (error) {
    return response.BAD_REQUEST({
      res,
      message: error.details.map(item => item.message).join(", ")
    });
  }

  const quote = await db.quote.create({
    ...value,
    id: `QT-${randomUUID()}`,
    status: value.status || "New Request",
    items: value.items,
    artworkFiles: value.artworkFiles || [],
    discountAmount: value.discountAmount || 0,
    shippingEstimate: value.shippingEstimate || 0
  });

  return response.OK({
    res,
    message: messages.QUOTE_CREATED,
    data: serializeQuote(quote)
  });
};

// UPDATE quote
exports.update = async (req, res) => {
  const quote = await db.quote.findByPk(req.params.id);

  if (!quote) {
    return response.NOT_FOUND({
      res,
      message: 	messages.QUOTE_NOT_FOUND
    });
  }

  const { error, value } = updateQuoteSchema.validate(req.body, {
    abortEarly: false
  });

  if (error) {
    return response.BAD_REQUEST({
      res,
      message: error.details.map(item => item.message).join(", ")
    });
  }

  await quote.update(value);

  return response.OK({
    res,
    message: messages.QUOTE_UPDATED,
    data: serializeQuote(quote)
  });
};

// DELETE quote
exports.remove = async (req, res) => {
  const quote = await db.quote.findByPk(req.params.id);

  if (!quote) {
    return response.NOT_FOUND({
      res,
      message: 	messages.QUOTE_NOT_FOUND
    });
  }

  if (quote.convertedOrderId) {
    return response.BAD_REQUEST({
      res,
      message: 	messages.QUOTE_DELETE_ORDER_LINKED
    });
  }

  await quote.destroy();

  return response.OK({
    res,
    message: 	messages.QUOTE_DELETED
  });
};