const messages = require("../../json/message.json");
const apiResponse = require("../../utils/api.response");
const { db } = require("../../models");
const {
  USER_TYPE: { ADMIN },
} = require("../../json/enums.json");

module.exports = exports = {

  createCart: async (req, res) => {
    const body = req.body;

    let items = [];

    // New format: { productId, qty }
    if (body.productId) {
      items = [{
        productId: body.productId,
        qty: body.qty || 1,
        productVariantSizeId: body.productVariantSizeId,
        printingSelections: body.printingSelections,
      }];
    }
    // Array format: [{ productId, qty }]
    else if (Array.isArray(body)) {
      items = body.map((item) => ({
        productId: item.productId,
        qty: item.qty || 1,
        productVariantSizeId: item.productVariantSizeId,
        printingSelections: item.printingSelections,
      }));
    }

    if (!Array.isArray(items) || items.length === 0) {
      return apiResponse.BAD_REQUEST({ res, message: "Invalid payload" });
    }

    const invalidProductIds = [];
    const insufficientStockItems = [];

    // Whole thing runs inside one transaction that locks the cart row —
    // confirmed live that without this, concurrent add-to-cart requests for
    // the same product each see "no existing item" before any of them
    // commits, so N concurrent requests created N duplicate cart_item rows
    // instead of one row with an accumulated qty (and some increments were
    // lost outright on top of that). Locking the cart row serializes these
    // requests for the same user's cart; increment() below is then also
    // atomic at the SQL level (UPDATE ... SET qty = qty + ?) rather than a
    // separate read-then-write.
    await db.sequelize.transaction(async (transaction) => {
      // Every user gets exactly one cart, reused across calls. This used to
      // unconditionally `create()` a new cart row on every single add-to-cart
      // request, so a user's items ended up scattered across multiple cart rows
      // under different cartIds. Checkout still summed everything correctly
      // (it queries by userId), but it only ever recorded ONE of those cartIds
      // in the Stripe session metadata — so the webhook, which fetches items by
      // that specific cartId, would silently fulfill an order missing whatever
      // was attached to the other cart row(s), even though the customer was
      // correctly charged for all of it. findOrCreate fixes this at the root.
      const [cart] = await db.cart.findOrCreate({
        where: { userId: req.user.id },
        defaults: { userId: req.user.id },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      for (const item of items) {
        if (!item.productId) continue;

        const product = await db.product.findOne({ where: { id: item.productId }, transaction });
        if (!product) {
          invalidProductIds.push(item.productId);
          continue;
        }

        // Two different colors/sizes of the same product must land on
        // separate cart lines — matching on productVariantSizeId (or its
        // absence, via IS NULL) alongside productId does that. A plain,
        // non-variant add (productVariantSizeId undefined/null) behaves
        // exactly as before: one line per product, qty accumulates.
        let variantSize = null;
        if (item.productVariantSizeId) {
          variantSize = await db.productVariantSize.findOne({
            where: { id: item.productVariantSizeId },
            include: [{ model: db.productVariant, as: "variant" }],
            transaction,
          });
          if (!variantSize || variantSize.variant?.productId !== item.productId) {
            invalidProductIds.push(item.productId);
            continue;
          }
        }

        const existingItem = await db.cartItem.findOne({
          where: {
            cartId: cart.id,
            productId: item.productId,
            userId: req.user.id,
            productVariantSizeId: item.productVariantSizeId || null,
          },
          transaction,
        });

        const requestedQty = item.qty || 1;
        const totalQtyAfter = (existingItem?.qty || 0) + requestedQty;

        // Best-effort check — catches the obvious "more than exists" case
        // at add-to-cart time so the customer sees it immediately, rather
        // than only at checkout. The authoritative, race-safe check and
        // deduction happens at order-creation time (service/order.service.js),
        // which is what actually protects the stock number.
        if (variantSize && variantSize.stock < totalQtyAfter) {
          insufficientStockItems.push({
            productId: item.productId,
            productVariantSizeId: item.productVariantSizeId,
            requestedQty: totalQtyAfter,
            availableStock: variantSize.stock,
          });
          continue;
        }

        if (existingItem) {
          await existingItem.increment("qty", { by: requestedQty, transaction });
          // Printing selections are only set when a line is first created —
          // re-adding the same product+variant just bumps quantity, it
          // doesn't redefine what was already configured for that line.
        } else {
          const newItem = await db.cartItem.create({
            cartId: cart.id,
            productId: item.productId,
            userId: req.user.id,
            // variant is a free-form JSON blob (color/size/whatever the client
            // picked) — kept as-is, but price is never taken from the request.
            // The old code accepted body.salesPrice / body.variant.price
            // directly from the client, which meant a caller could set
            // whatever price it wanted on its own cart item. Checkout already
            // ignores this and charges the live product price, but the cart
            // itself shouldn't accept client-supplied pricing either.
            variant: body.variant || {},
            productVariantSizeId: item.productVariantSizeId || null,
            mrp: product.mrp,
            salesPrice: product.salesPrice,
            qty: requestedQty,
          }, { transaction });

          if (item.printingSelections?.length) {
            await db.cartItemPrinting.bulkCreate(
              item.printingSelections.map((sel) => ({
                cartItemId: newItem.id,
                printingOptionId: sel.printingOptionId,
                designUrl: sel.designUrl || null,
              })),
              { transaction }
            );
          }
        }
      }
    });

    if (invalidProductIds.length) {
      return apiResponse.BAD_REQUEST({
        res,
        message: messages.PRODUCT_NOT_FOUND,
        data: { invalidProductIds },
      });
    }

    if (insufficientStockItems.length) {
      return apiResponse.BAD_REQUEST({
        res,
        message: "Requested quantity exceeds available stock",
        data: { insufficientStockItems },
      });
    }

    return apiResponse.OK({ res, message: messages.CART_ADDED });
  },

  getCartItems: async (req, res) => {
    try {
      let { page, limit, sortBy, sortOrder } = req.query;

      page = parseInt(page) || 1;
      limit = parseInt(limit) || 10;
      sortBy = sortBy || "createdAt";
      sortOrder = sortOrder || "DESC";

      const cart = await db.cart.findOne({
        where: { userId: req.user.id },
        attributes: ["id"],
        raw: true,
      });

      if (!cart) {
        return apiResponse.OK({
          res,
          message: messages.CART_FETCHED,
          data: { data: [], total_amount: 0, finalAmountShip: 0, count: 0 },
        });
      }

      const data = await db.cartItem.findAll({
        where: { userId: req.user.id, cartId: cart.id },
        include: [
          {
            model: db.product,
            as: "product",
            attributes: { exclude: ["isActive", "createdAt", "updatedAt"] },
          },
          {
            model: db.productVariantSize,
            as: "variantSize",
            required: false,
            include: [{ model: db.productVariant, as: "variant" }],
          },
          {
            model: db.cartItemPrinting,
            as: "printingSelections",
            required: false,
            include: [{ model: db.printingOption, as: "printingOption" }],
          },
        ],
        limit,
        offset: (page - 1) * limit,
        order: [[sortBy, sortOrder]],
      });

      // Price shown here — and total_amount below — comes from the live
      // product record, not the mrp/salesPrice snapshotted on the cart item
      // at add-time. Checkout (createCheckoutSession) already charges the
      // live price; the cart view used to show the stale snapshot instead,
      // so a customer could see one total in their cart and be charged a
      // different one at checkout. Keeping both reads from the same source
      // of truth fixes that mismatch.
      const products = data.map((cartItem) => ({
        id: cartItem.id,
        cartId: cart.id,
        productId: cartItem.productId,
        productName: cartItem.product?.productName,
        imageUrls: cartItem.product?.imageUrls,
        qty: cartItem.qty,
        mrp: cartItem.product?.mrp,
        salesPrice: cartItem.product?.salesPrice,
        variant: cartItem.variant,
        variantSize: cartItem.variantSize ? {
          id: cartItem.variantSize.id,
          size: cartItem.variantSize.size,
          color: cartItem.variantSize.variant?.color,
          images: cartItem.variantSize.variant?.images,
        } : null,
        printingSelections: (cartItem.printingSelections || []).map((sel) => ({
          id: sel.id,
          designUrl: sel.designUrl,
          side: sel.printingOption?.side,
          position: sel.printingOption?.position,
          price: sel.printingOption?.price,
        })),
      }));

      const total_amount = products.reduce((sum, item) => {
        const printingTotal = item.printingSelections.reduce(
          (pSum, sel) => pSum + parseFloat(sel.price || 0),
          0,
        );
        return sum + (parseFloat(item.salesPrice || 0) + printingTotal) * item.qty;
      }, 0);

      let finalAmountShip = 0;
      const shippingData = await db.shippingQuote.findOne({
        where: { cartId: cart.id },
        attributes: ["finalShipAmount"],
        raw: true,
      });
      if (shippingData) {
        finalAmountShip = shippingData.finalShipAmount || 0;
      }

      const totalCount = await db.cartItem.count({
        where: { userId: req.user.id, cartId: cart.id },
      });

      return apiResponse.OK({
        res,
        message: messages.CART_FETCHED,
        data: { data: products, total_amount, finalAmountShip, count: totalCount },
      });
    } catch (error) {
      // Previously this caught the error, logged it, and returned nothing —
      // no apiResponse call on this path at all — so a failure here left the
      // request hanging with no response until the client's own timeout,
      // rather than a clean error.
      console.error("getCartItems Error:", error);
      return apiResponse.CATCH_ERROR({
        res,
        message: messages.INTERNAL_SERVER_ERROR,
        data: { context: error.message },
      });
    }
  },

  // :id here is the cart ITEM id — same as delete below. (emptyCart, further
  // down, addresses the cart itself instead, since "empty" only makes sense
  // at the cart level.) This used to look up by productId instead, so this
  // endpoint and delete/toggleActive disagreed on what :id even meant.
  update: async (req, res) => {
    const cartItem = await db.cartItem.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!cartItem)
      return apiResponse.NOT_FOUND({ res, message: messages.CART_NOT_FOUND });

    await cartItem.update(req.body);
    return apiResponse.OK({ res, message: messages.CART_UPDATE, data: cartItem });
  },

  deleteCart: async (req, res) => {
    try {
      const cartItemId = req.params.id;

      const cartItem = await db.cartItem.findOne({
        where: { id: cartItemId, userId: req.user.id },
      });

      if (!cartItem) {
        return apiResponse.NOT_FOUND({ res, message: messages.CART_NOT_FOUND });
      }

      await db.cartItem.destroy({ where: { id: cartItemId } });

      return apiResponse.OK({ res, message: messages.CART_DELETED });
    } catch (error) {
      // apiResponse.SERVER_ERROR doesn't exist on utils/api.response.js — any
      // failure here would have thrown a second, unrelated TypeError instead
      // of returning the actual error.
      return apiResponse.CATCH_ERROR({
        res,
        message: "Failed to delete cart item",
        data: { context: error.message },
      });
    }
  },

  emptyCart: async (req, res) => {
    const cart = await db.cart.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!cart)
      return apiResponse.NOT_FOUND({ res, message: messages.CART_NOT_FOUND });
    await db.cartItem.destroy({ where: { cartId: cart.id } });

    return apiResponse.OK({ res, message: messages.CART_DELETED });
  },
};
