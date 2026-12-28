const { db } = require("../models");
const messages = require("../json/message.json");

class OfferError extends Error {
  constructor(message) {
    super(message);
    this.code = "OFFER_ERROR";
  }
}

function toCents(value) {
  return Math.round(Number(value || 0) * 100);
}

function getToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Australia/Brisbane",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date()).reduce((result, part) => {
    if (part.type === "year") result.year = part.value;
    if (part.type === "month") result.month = part.value;
    if (part.type === "day") result.day = part.value;
    return result;
  }, { year: "", month: "", day: "" });
}

function getEffectiveStatus(offer) {
  const { year, month, day } = getToday();
  const today = `${year}-${month}-${day}`;

  if (offer.status === "Inactive") return "Inactive";
  if (today > offer.endDate) return "Inactive";
  if (today < offer.startDate) return "Scheduled";

  return "Active";
}

function calculateDiscount(offer, items) {
  if (offer.status === "Inactive") {
    throw new OfferError(messages.OFFER_INACTIVE);
  }

  const { year, month, day } = getToday();
  const today = `${year}-${month}-${day}`;

  if (today < offer.startDate) {
    throw new OfferError(messages.OFFER_NOT_STARTED);
  }

  if (today > offer.endDate) {
    throw new OfferError(messages.OFFER_EXPIRED);
  }

  if (
    offer.usageLimit !== null &&
    Number(offer.usedCount) >= Number(offer.usageLimit)
  ) {
    throw new OfferError(messages.OFFER_LIMIT_REACHED);
  }

  const category = String(offer.category).trim().toLowerCase();

  const eligibleItems = items.filter(item =>
    category === "all categories" ||
    String(item.category).trim().toLowerCase() === category
  );

  if (!eligibleItems.length) {
    throw new OfferError(messages.OFFER_CATEGORY_MISMATCH);
  }

  const eligibleCents = eligibleItems.reduce(
    (sum, item) =>
      sum + toCents(item.unitPrice) * Number(item.qty),
    0
  );

  if (eligibleCents < toCents(offer.minOrderValue)) {
    throw new OfferError(messages.OFFER_MINIMUM_NOT_MET);
  }

  let discountCents;

  if (offer.discountType === "percentage") {
    // Percentage stored to two decimal places.
    const percentageHundredths = toCents(offer.discountValue);

    discountCents = Math.round(
      eligibleCents * percentageHundredths / 10000
    );
  } else {
    discountCents = toCents(offer.discountValue);
  }

  if (offer.maxDiscount !== null) {
    discountCents = Math.min(
      discountCents,
      toCents(offer.maxDiscount)
    );
  }

  discountCents = Math.min(discountCents, eligibleCents);

  return {
    offerId: offer.id,
    code: offer.code,
    eligibleSubtotal: eligibleCents / 100,
    discountAmount: discountCents / 100,
    discountCents
  };
}

async function prepareOffer(code, items, transaction) {
  const offer = await db.offer.findOne({
    where: {
      code: String(code).trim().toUpperCase()
    },
    transaction,
    lock: transaction.LOCK.UPDATE
  });

  if (!offer) {
    throw new OfferError(messages.OFFER_INVALID_CODE);
  }

  const calculation = calculateDiscount(offer, items);

  return { offer, calculation };
}

async function recordRedemption(offer, calculation, orderId, transaction) {
  const existing = await db.offerRedemption.findOne({
    where: { orderId },
    transaction
  });

  if (existing) {
    throw new OfferError(messages.OFFER_ALREADY_REDEEMED);
  }

  await db.offerRedemption.create({
    offerId: offer.id,
    orderId: String(orderId),
    code: offer.code,
    discountAmount: calculation.discountAmount
  }, { transaction });

  await offer.increment("usedCount", {
    by: 1,
    transaction
  });
}

module.exports = {
  OfferError,
  getEffectiveStatus,
  calculateDiscount,
  prepareOffer,
  recordRedemption
};