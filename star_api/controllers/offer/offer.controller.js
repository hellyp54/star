const { UniqueConstraintError } = require("sequelize");

const { db } = require("../../models");
const response = require("../../utils/api.response");
const messages = require("../../json/message.json");
const { Op } = require("sequelize");
const {
  createOfferSchema,
  updateOfferSchema
} = require("./offer.validator");
const { getEffectiveStatus } = require("../../service/offer.service");


function serializeOffer(record) {
  const offer = record.get({ plain: true });

  return {
    ...offer,
    discountValue: Number(offer.discountValue),
    minOrderValue: Number(offer.minOrderValue),
    maxDiscount: offer.maxDiscount === null
      ? null
      : Number(offer.maxDiscount),
    effectiveStatus: getEffectiveStatus(offer)
  };
}

function validationError(res, error) {
  return response.BAD_REQUEST({
    res,
    message: messages.OFFER_VALIDATION_ERROR,
    data: {
      errors: error.details.map(item => item.message)
    }
  });
}

function offerFields(record) {
  const offer = serializeOffer(record);

  return {
    title: offer.title,
    code: offer.code,
    discountType: offer.discountType,
    discountValue: offer.discountValue,
    minOrderValue: offer.minOrderValue,
    maxDiscount: offer.maxDiscount,
    usageLimit: offer.usageLimit,
    category: offer.category,
    startDate: offer.startDate,
    endDate: offer.endDate,
    status: offer.status,
    description: offer.description || ""
  };
}

// GET all offers
exports.list = async (req, res) => {
  const { search, status, category, discountType } = req.query;

  const where = {};

  if (typeof search === "string" && search.trim()) {
    const keyword = search.trim();

    where[Op.or] = [
      { title: { [Op.like]: `%${keyword}%` } },
      { code: { [Op.like]: `%${keyword}%` } },
      { category: { [Op.like]: `%${keyword}%` } },
      { description: { [Op.like]: `%${keyword}%` } }
    ];
  }

  if (["Active", "Scheduled", "Inactive"].includes(status)) {
    where.status = status;
  }

  if (typeof category === "string" && category.trim()) {
    where.category = category.trim();
  }

  if (["percentage", "flat"].includes(discountType)) {
    where.discountType = discountType;
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(
    100,
    Math.max(1, parseInt(req.query.limit, 10) || 20)
  );

  const allowedSortFields = [
    "createdAt",
    "title",
    "code",
    "discountValue",
    "startDate",
    "endDate",
    "status"
  ];

  const sortBy = allowedSortFields.includes(req.query.sortBy)
    ? req.query.sortBy
    : "createdAt";

  const sortOrder = req.query.sortOrder === "ASC"
    ? "ASC"
    : "DESC";

  const { count, rows } = await db.offer.findAndCountAll({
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
    messages: messages.OFFERS_FETCHED,
    count,
    page,
    limit,
    totalPages: Math.ceil(count / limit),
    payload: rows.map(serializeOffer)
  });

};


// GET one offer
exports.get = async (req, res) => {
  const offer = await db.offer.findByPk(req.params.id);

   if (!offer) {
    return response.NOT_FOUND({
      res,
      message: messages.OFFER_NOT_FOUND
    });
  }

  return res.status(200).json({
    success: true,
    messages: messages.OFFER_FETCHED,
    count: 1,
    payload: serializeOffer(offer)
  });
};

// CREATE offer
exports.create = async (req, res) => {
  const { error, value } = createOfferSchema.validate(
    req.body,
    { abortEarly: false }
  );

  if (error) {
    return validationError(res, error);
  }

  try {
    const offer = await db.offer.create(value);

    return response.OK({
      res,
      message: messages.OFFER_CREATED,
      data: serializeOffer(offer)
    });
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      return response.DUPLICATE_VALUE({
        res,
        message: messages.OFFER_CODE_EXISTS
      });
    }

    throw error;
  }
};

// UPDATE offer
exports.update = async (req, res) => {
  const offer = await db.offer.findByPk(req.params.id);

  if (!offer) {
    return response.NOT_FOUND({
      res,
      message: messages.OFFER_NOT_FOUND
    });
  }

  const patch = updateOfferSchema.validate(req.body, {
    abortEarly: false
  });

  if (patch.error) {
    return validationError(res, patch.error);
  }

  // Validate the complete result after applying changes
  const { error, value } = createOfferSchema.validate(
    {
      ...offerFields(offer),
      ...patch.value
    },
    { abortEarly: false }
  );

  if (error) {
    return validationError(res, error);
  }

  try {
    await offer.update(value);

    return response.OK({
      res,
      message: messages.OFFER_UPDATED,
      data: serializeOffer(offer)
    });
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      return response.DUPLICATE_VALUE({
        res,
        message: messages.OFFER_CODE_EXISTS
      });
    }

    throw error;
  }
};

// DELETE endpoint deactivates the offer
exports.remove = async (req, res) => {
  const offer = await db.offer.findByPk(req.params.id);

  if (!offer) {
    return response.NOT_FOUND({
      res,
      message: messages.OFFER_NOT_FOUND
    });
  }

  await offer.update({
    status: "Inactive"
  });

  return response.OK({
    res,
    message: messages.OFFER_DEACTIVATED,
    data: serializeOffer(offer)
  });
};

