const { db } = require("../models");
const { Op } = require("sequelize");
const moment = require("moment");
const emailSender = require("../email/emailSender");
const messages = require("../json/message.json");

const {
  OfferError,
  prepareOffer,
  recordRedemption
} = require("./offer.service");

async function generateUniqueOrderNumber() {
  const randomNumber = Math.floor(
    1000000000 + Math.random() * 9000000000
  );

  const exists = await db.order.findOne({
    where: { orderNumber: randomNumber },
    raw: true
  });

  return exists
    ? generateUniqueOrderNumber()
    : randomNumber;
}

// Thrown when a cart has nothing left to fulfill — either it was genuinely
// empty, or (the case this exists for) a concurrent call already consumed it.
// Callers branch on err.code rather than message text.
class CartEmptyError extends Error {
  constructor(message = "Cart is empty") {
    super(message);
    this.code = "CART_EMPTY";
  }
}

// Thrown when a variant's stock can't cover the requested quantity at the
// moment of order creation — the authoritative check (the best-effort one
// in cart.controller.js can go stale after add-to-cart and before checkout).
class InsufficientStockError extends Error {
  constructor(message = "Insufficient stock for one or more items") {
    super(message);
    this.code = "INSUFFICIENT_STOCK";
  }
}

/**
 * Creates an order + orderItems from a user's cart, clears the cart, and
 * best-effort emails a confirmation. Shared by the direct order API and the
 * Stripe webhook so both paths build orders the same way instead of
 * duplicating this logic.
 *
 * Confirmed live: two concurrent callers for the same cart (two Stripe
 * sessions both completing, or a double-clicked "Place order") used to both
 * read the same cart items before either deleted them, producing two paid
 * orders for one cart. Everything here — the read, the order/orderItems
 * creation, and the cart cleanup — now happens inside one transaction that
 * locks the cart row first, so a second concurrent call blocks until the
 * first commits, then re-reads and finds the cart already emptied.
 */
async function createOrderFromCartItems({
  userId,
  user,
  cartId,
  addressFields = {},
  payment = {},
  promoCode
}) {
  const { newOrder, orderSummary, offerCalculation } =
    await db.sequelize.transaction(async (transaction) => {

      // Lock cart before loading items
      const cart = await db.cart.findOne({
        where: { id: cartId, userId },
        transaction,
        lock: transaction.LOCK.UPDATE
      });

      if (!cart) {
        throw new CartEmptyError();
      }

      const cartItems = await db.cartItem.findAll({
        where: { userId, cartId },

        include: [
          {
            model: db.product,
            as: "product",

            attributes: [
              "productName",
              "salesPrice",
              "mrp",
              "imageUrls"
            ],

            // Category is required for category-specific offers.
            include: [
              {
                model: db.category,
                as: "category",
                attributes: ["name"],
                required: false
              }
            ]
          },
          {
            model: db.productVariantSize,
            as: "variantSize",
            required: false,

            include: [
              {
                model: db.productVariant,
                as: "variant"
              }
            ]
          },
          {
            model: db.cartItemPrinting,
            as: "printingSelections",
            required: false,

            include: [
              {
                model: db.printingOption,
                as: "printingOption"
              }
            ]
          }
        ],

        transaction
      });

      if (!cartItems.length) {
        throw new CartEmptyError();
      }

      // Calculate item prices including printing selections
      const pricedItems = cartItems.map(item => {
        const printingTotal = (
          item.printingSelections || []
        ).reduce(
          (sum, selection) =>
            sum + Number(selection.printingOption?.price || 0),
          0
        );

        const basePrice = Number(
          item.product?.salesPrice ?? item.salesPrice
        );

        return {
          qty: Number(item.qty),
          unitPrice: basePrice + printingTotal,
          category: item.product?.category?.name
        };
      });

      // Validate and calculate the promotional discount
      let preparedOffer = null;

      if (promoCode?.trim()) {
        // Paid checkout needs a separate offer reservation workflow.
        if (
          payment.totalAmount != null ||
          payment.stripeSessionId
        ) {
          throw new OfferError(
            messages.OFFER_PAYMENT_NOT_SUPPORTED
          );
        }

        preparedOffer = await prepareOffer(
          promoCode,
          pricedItems,
          transaction
        );
      }

      // Calculate subtotal in cents
      const subtotalCents = pricedItems.reduce(
        (sum, item) =>
          sum +
          Math.round(item.unitPrice * 100) * item.qty,
        0
      );

      // Apply the calculated discount
      const discountCents =
        preparedOffer?.calculation.discountCents || 0;

      // Preserve the existing payment total for Stripe orders.
      const totalAmount =
        payment.totalAmount ??
        (subtotalCents - discountCents) / 100;

      const newOrder = await db.order.create({
        orderNumber: await generateUniqueOrderNumber(),
        userId,
        orderDate: new Date(),

        ...addressFields,

        stripeSessionId: payment.stripeSessionId,
        stripePaymentIntentId: payment.stripePaymentIntentId,
        paymentStatus: payment.paymentStatus || "pending",
        currency: payment.currency,
        totalAmount
      }, {
        transaction
      });

      // Record redemption and increment usedCount within the transaction
      if (preparedOffer) {
        await recordRedemption(
          preparedOffer.offer,
          preparedOffer.calculation,
          newOrder.id,
          transaction
        );
      }

      const orderSummary = [];

      for (const item of cartItems) {
        const productName =
          item.product?.productName || item.productName;

        const mrp =
          item.product?.mrp ?? item.mrp;

        const salesPrice =
          item.product?.salesPrice ?? item.salesPrice;

        // cartItem stores the chosen variant as a JSON blob; orderItems has dedicated
        // color/size/imageUrls columns, so the variant needs to be unpacked into them
        // (the old code passed `variant` straight through, which Sequelize silently
        // dropped since orderItems has no `variant` column — color/size were never saved).
        const variant = item.variant || {};

        // Authoritative, race-safe stock check + deduction: a single
        // conditional UPDATE, not a separate read-then-write. If another
        // order already took the last unit between our cart read and the
        // time we get here, affectedCount is 0 and the whole transaction
        // (including any earlier decrements in this same order) rolls back — no partial orders.
        if (item.productVariantSizeId) {
          const [affectedCount] =
            await db.productVariantSize.update(
              {
                stock: db.sequelize.literal(
                  `stock - ${Number(item.qty)}`
                ),

                sold: db.sequelize.literal(
                  `sold + ${Number(item.qty)}`
                )
              },
              {
                where: {
                  id: item.productVariantSizeId,

                  stock: {
                    [Op.gte]: Number(item.qty)
                  }
                },

                transaction
              }
            );

          if (affectedCount === 0) {
            throw new InsufficientStockError();
          }
        }

        const newOrderItem = await db.orderItems.create({
          orderId: newOrder.id,
          productId: item.productId,

          productVariantSizeId:
            item.productVariantSizeId || null,

          qty: item.qty,
          mrp,
          salesPrice,
          productName,

          // A real variant's color/size wins when present; otherwise fall
          // back to the old free-form JSON blob, exactly as before.
          color:
            item.variantSize?.variant?.color ??
            variant.color,

          size:
            item.variantSize?.size ??
            variant.size,

          imageUrls:
            item.variantSize?.variant?.images ||
            variant.images ||
            item.product?.imageUrls,

          finalShipAmount: item.finalShipAmount,
          quote: item.quote,
          userId
        }, {
          transaction
        });

        if (item.printingSelections?.length) {
          await db.orderItemPrinting.bulkCreate(
            item.printingSelections.map(sel => ({
              orderItemId: newOrderItem.id,
              printingOptionId: sel.printingOptionId,
              side: sel.printingOption?.side,
              position: sel.printingOption?.position,
              price: sel.printingOption?.price,
              designUrl: sel.designUrl
            })),
            {
              transaction
            }
          );
        }

        await db.cartItem.destroy({
          where: { id: item.id },
          transaction
        });

        orderSummary.push({
          name: productName,
          quantity: item.qty,
          price: Number(salesPrice),
          total: Number(salesPrice) * Number(item.qty)
        });
      }

      // Cart is now consumed — release the checkout-session lock so a future,
      // genuinely new checkout for this (reused) cart isn't blocked forever.
      if (cart.activeStripeSessionId) {
        await cart.update(
          { activeStripeSessionId: null },
          { transaction }
        );
      }

      return {
        newOrder,
        orderSummary,
        offerCalculation: preparedOffer?.calculation || null
      };
    });

  // Send confirmation after the transaction commits
  const emailContent = {
    orderId: newOrder.orderNumber,

    deliveryDate: moment()
      .add(5, "days")
      .format("MMMM DD, YYYY"),

    amount: Number(newOrder.totalAmount),

    discountAmount:
      offerCalculation?.discountAmount || 0,

    promoCode:
      offerCalculation?.code || null,

    orderSummary
  };

  try {
    await emailSender(
      user,
      emailContent,
      "order"
    );
  } catch (error) {
    console.error(
      "Order confirmation email failed:",
      error?.response?.data || error.message
    );
  }

  return newOrder;
}

module.exports = {
  createOrderFromCartItems,
  generateUniqueOrderNumber,
  CartEmptyError,
  InsufficientStockError
};