const messages = require("../../json/message.json");
const apiResponse = require("../../utils/api.response");
const { db } = require("../../models");
const { USER_TYPE: { ADMIN }, PAYMENT_STATUS } = require("../../json/enums.json");
const { Op, where } = require('sequelize');
const { generateInvoiceHTML } = require("../../service/htmlInvoice.service");
const moment = require('moment');
const { createOrderFromCartItems, CartEmptyError, InsufficientStockError } = require("../../service/order.service.js");
const { adminOrderUpdateSchema, adminOrderCreateSchema } = require("./order.validator");

function serializeOrder(record) {
  const order = record.get({ plain: true });

  return {
    ...order,
    grandTotal: Number(order.totalAmount),
    itemsSubTotal: Number(order.itemsSubTotal),
    setupFeesTotal: Number(order.setupFeesTotal),
    discountAmount: Number(order.discountAmount),
    shippingCost: Number(order.shippingCost),
    taxAmount: Number(order.taxAmount),

    totalUnits: (order.items || []).reduce(
      (sum, item) => sum + Number(item.totalQty || 0),
      0
    )
  };
}

module.exports = exports = {

  // GET all admin orders
  adminList: async (req, res) => {
    const {
      search,
      status,
      paymentStatus
    } = req.query;

    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 20)
    );

    const where = {};

    if (typeof search === "string" && search.trim()) {
      const keyword = search.trim();

      where[Op.or] = [
        { orderNumber: { [Op.like]: `%${keyword}%` } },
        { customerName: { [Op.like]: `%${keyword}%` } },
        { customerEmail: { [Op.like]: `%${keyword}%` } },
        { companyName: { [Op.like]: `%${keyword}%` } }
      ];
    }

    if (typeof status === "string" && status) {
      where.status = status;
    }

    if (
      typeof paymentStatus === "string" &&
      paymentStatus
    ) {
      where.paymentStatus = paymentStatus;
    }

    const allowedSortFields = [
      "createdAt",
      "orderDate",
      "orderNumber",
      "customerName",
      "status",
      "totalAmount"
    ];

    const sortBy = allowedSortFields.includes(
      req.query.sortBy
    )
      ? req.query.sortBy
      : "createdAt";

    const sortOrder =
      req.query.sortOrder === "ASC" ? "ASC" : "DESC";

    const { count, rows } =
      await db.order.findAndCountAll({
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
      messages: messages.ORDERS_FETCHED,
      count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
      payload: rows.map(serializeOrder)
    });
  },

  // GET one admin order
  adminGet: async (req, res) => {
    const order = await db.order.findByPk(
      req.params.id
    );

    if (!order) {
      return apiResponse.NOT_FOUND({
        res,
        message: messages.ORDER_NOT_FOUND
      });
    }

    return apiResponse.OK({
      res,
      message: messages.ORDER_FETCHED,
      data: serializeOrder(order)
    });
  },

  

  // PATCH order fulfillment details and image
adminUpdate: async (req, res) => {
    const order = await db.order.findByPk(req.params.id);

    if (!order) {
        return apiResponse.NOT_FOUND({
            res,
            message: messages.ORDER_NOT_FOUND
        });
    }

    const imageUpdate = req.orderImageUpdate;
    const body = req.body || {};
    let value = {};

    // Validate fields when updating status or other details.
    if (Object.keys(body).length > 0 || !imageUpdate) {
        const { error, value: validated } =
            adminOrderUpdateSchema.validate(body, {
                abortEarly: false
            });

        if (error) {
            return apiResponse.BAD_REQUEST({
                res,
                message: messages.ORDER_VALIDATION_ERROR,
                data: {
                    errors: error.details.map(item => item.message)
                }
            });
        }

        value = validated;
    }

    // Update the selected product image.
    if (imageUpdate) {
        const index = Number(imageUpdate.index);

        if (
            !/^\d+$/.test(String(imageUpdate.index)) ||
            !Number.isSafeInteger(index) ||
            !Array.isArray(order.items) ||
            index >= order.items.length ||
            !imageUpdate.path
        ) {
            return apiResponse.BAD_REQUEST({
                res,
                message: "Invalid item index or image"
            });
        }

        value.items = order.items.map((item, i) =>
            i === index
                ? { ...item, image: imageUpdate.path }
                : item
        );
    }

    const nextStatus = value.status ?? order.status;

    const courier = Object.hasOwn(value, "courierName")
        ? value.courierName
        : order.courierName;

    const tracking = Object.hasOwn(value, "trackingNumber")
        ? value.trackingNumber
        : order.trackingNumber;

    const shippingStatuses = [
        "Shipped",
        "Out for Delivery",
        "Delivered"
    ];

    if (
        shippingStatuses.includes(nextStatus) &&
        courier !== "Brisbane Warehouse Pickup" &&
        (!courier?.trim() || !tracking?.trim())
    ) {
        return apiResponse.BAD_REQUEST({
            res,
            message: messages.ORDER_TRACKING_REQUIRED
        });
    }

    if (value.dispatchedDate === "") {
        value.dispatchedDate = null;
    }

    if (value.estimatedDeliveryDate === "") {
        value.estimatedDeliveryDate = null;
    }

    await order.update(value);

    return apiResponse.OK({
        res,
        message: messages.ORDER_UPDATED,
        data: serializeOrder(order)
    });
},

    // Direct (non-Stripe) order placement, e.g. for cash-on-delivery style flows.
    // Shares its order/orderItems creation logic with the Stripe webhook handler
    // via service/order.service.js so the two paths can't drift apart.
    createOrder: async (req, res) => {
        try {
            const {
                email,
                phone,
                address_line1,
                suburb,
                postcode,
                state_code,
                state_name,
                country
            } = req.body;

            const cart = await db.cartItem.findOne({ where: { userId: req.user.id }, attributes: ["cartId"] });
            if (!cart) {
                return apiResponse.BAD_REQUEST({ res, message: messages.CART_NOT_FOUND });
            }

            const newOrder = await createOrderFromCartItems({
                userId: req.user.id,
                user: req.user,
                cartId: cart.cartId,
                addressFields: { email, phone, address_line1, suburb, postcode, state_code, state_name, country },
                payment: { paymentStatus: PAYMENT_STATUS.PENDING },
                promoCode: req.body.promoCode
            });

            return apiResponse.OK({
                res,
                message: messages.ORDER_PLACED,
                data: { orderId: newOrder.id, orderNumber: newOrder.orderNumber }
            });

        } catch (err) {
            if (err.code === "OFFER_ERROR") {
            return apiResponse.BAD_REQUEST({
                res,
                message: err.message
            });
            }
            // CartEmptyError here means a concurrent duplicate request (a
            // double-clicked "Place order") already consumed this cart between
            // this request starting and reaching the service's lock — the
            // other request placed the order, this one has nothing left to do.
            // Same response as a genuinely empty cart, which is what this
            // effectively is by the time this request got the lock.
            if (err instanceof CartEmptyError) {
                return apiResponse.BAD_REQUEST({ res, message: messages.CART_NOT_FOUND });
            }
            if (err instanceof InsufficientStockError) {
                return apiResponse.BAD_REQUEST({ res, message: err.message });
            }

            console.error("createOrder error:", err);
            return apiResponse.BAD_REQUEST({ res, message: err.message });
        }
    },




    getOrders: async (req, res) => {
        let { page, limit, sortBy, sortOrder, search, ...query } = req.query;

        page = parseInt(page) || 1;
        limit = parseInt(limit) || 10;
        sortBy = sortBy || "createdAt";
        sortOrder = sortOrder || "DESC";

        // Step 1: Get all reviews of the logged-in user
        const userReviews = await db.review.findAll({
            where: { userId: req.user.id },
            attributes: ['productId']
        });

        const reviewedProductIds = new Set(userReviews.map(r => r.productId));

        // Step 2: Fetch orders along with orderItems and shippingQuotes.
        // where here used to be just {userId}, missing ...query — while the
        // count below included it. The validator allows filtering this list
        // by `id`, so a caller filtering to one order would get back a count
        // of 1 but a data array containing every order they own. Both now
        // share the exact same where clause so they can't drift apart again.
        const where = { userId: req.user.id, ...query };

        let data = await db.order.findAll({
            where,
            include: [
                {
                    model: db.orderItems,
                    as: 'orderItems',
                    attributes: ['id', 'orderId', 'mrp', 'salesPrice', 'qty', 'color', 'size', 'imageUrls', 'productId', 'productName', 'deliveryStatus', 'dispatchDate', 'productDescription'],
                    include: [
                        {
                            model: db.orderItemPrinting,
                            as: 'printingSelections',
                            attributes: ['side', 'position', 'price', 'designUrl'],
                        },
                    ],
                },
                // {
                //     model: db.shippingQuote, // change this to your actual model name
                //     as: 'shippingQuote', // make sure the alias matches your association
                //     attributes: ['finalShipAmount']
                // },
                // {
                //     model: 
                // }
            ],
            limit,
            offset: (page - 1) * limit,
            order: [[sortBy, sortOrder]],
        });

        // Step 3: Add isReview flag
        data = data.map(order => {
            const orderJson = JSON.parse(JSON.stringify(order));
            const orderItemsWithReview = orderJson.orderItems.map(item => ({
                ...item,
                isReview: reviewedProductIds.has(item.productId),
            }));

            // totalAmount used to read orderJson.shippingQuote?.finalShipAmount,
            // but shippingQuote was never included in this query — that path
            // was always undefined, so every order in this list always showed
            // totalAmount: 0. order.totalAmount is a real stored column now
            // (populated by service/order.service.js at creation time).
            return {
                ...orderJson,
                orderItems: orderItemsWithReview,
                totalAmount: orderJson.totalAmount || 0
            };
        });

        const count = await db.order.count({ where });

        return apiResponse.OK({
            res,
            message: messages.SUCCESS,
            data: { count, data }
        });
    },


    getOrdersForAdmin: async (req, res) => {
        let { page, limit, sortBy, sortOrder, search, startDate, endDate, mobile, ...query } = req.query;

        page = parseInt(page) || 1;
        limit = parseInt(limit) || 10;
        sortBy = sortBy || "orderDate";
        sortOrder = sortOrder || "DESC";
        search ?
            query = { ...query, orderNumber: { [Op.like]: `%${search}%` } }
            : query

        // Same class of bug as getOrders above, mirrored: the count here used
        // to only apply ...query, silently dropping the date-range filter
        // that the actual data query applied — so filtering by startDate/
        // endDate returned a correctly-filtered page but an unfiltered total
        // count. One where clause, used by both, fixes it the same way.
        const where = {
            ...query,
            ...(startDate && endDate ? {
                orderDate: { [Op.between]: [startDate, endDate] }
            } : {})
        };

        const data = await db.order.findAll({
            where,
            include: [
                {
                    model: db.user,
                    as: 'user',
                    attributes: { exclude: ["password", "refreshTokens", "roleId", "isActive", "createdAt", "updatedAt", "otp",] },
                    include: [
                        {
                            model: db.sendleUser,
                            as: "receivers"   // must match alias in user model
                        }
                    ],
                    // The user model's phone column is `mobileNo`, not `mobile` —
                    // filtering on `mobile` referenced a column that doesn't
                    // exist and threw a DB error any time ?mobile= was used.
                    where: mobile ? { mobileNo: { [Op.like]: `%${mobile}%` } } : {},
                },
            ],
            limit,
            offset: (page - 1) * limit,
            order: [[sortBy, sortOrder]],
            raw: true,
            nest: true
        });
        return apiResponse.OK({ res, message: messages.SUCCESS, data: { count: await db.order.count({ where }), data } });
    },

    getOrdersItemsForAdmin: async (req, res) => {
        let { page, limit, sortBy, sortOrder, search, startDate, endDate, ...query } = req.query;

        page = parseInt(page) || 1;
        limit = parseInt(limit) || 10;
        sortBy = sortBy || "createdAt";
        sortOrder = sortOrder || "DESC";

        // startDate/endDate are accepted by the validator but were previously
        // destructured out and never actually applied to the query.
        const where = {
            ...query,
            ...(startDate && endDate ? { createdAt: { [Op.between]: [startDate, endDate] } } : {}),
        };

        const data = await db.orderItems.findAll({
            where,
            limit,
            offset: (page - 1) * limit,
            order: [[sortBy, sortOrder]],
            raw: true,
            nest: true
        });
        return apiResponse.OK({ res, message: messages.SUCCESS, data: { count: await db.orderItems.count({ where }), data } });
    },

    // Any authenticated user could previously fetch ANY order by UUID here —
    // there was no userId restriction, so a stranger who somehow obtained
    // another customer's order id (a support ticket, a leaked URL, a shared
    // log line) could pull their full order + PII. Admins still see every
    // order; regular users only ever see their own.
    getOrderById: async (req, res) => {
        const isAdmin = req.user.role?.name === ADMIN;
        const data = await db.order.findOne({
            where: isAdmin ? { id: req.params.id } : { id: req.params.id, userId: req.user.id },
            include: [
                {
                    model: db.user,
                    as: 'user',
                    attributes: { exclude: ["password", "refreshTokens", "roleId", "isActive", "createdAt", "updatedAt", "otp",] },
                },
                {
                    model: db.orderItems,
                    as: 'orderItems',
                    include: [
                        {
                            model: db.orderItemPrinting,
                            as: 'printingSelections',
                            attributes: ['side', 'position', 'price', 'designUrl'],
                        },
                    ],
                },
            ],
        });

        if (!data) return apiResponse.NOT_FOUND({ res, message: messages.ORDER_NOT_FOUND });

        return apiResponse.OK({ res, message: messages.SUCCESS, data });
    },
    generateInvoice: async (req, res) => {
        const isAdmin = req.user.role?.name === ADMIN;
        const data = await db.order.findOne({
            where: isAdmin ? { id: req.params.id } : { id: req.params.id, userId: req.user.id },
            include: [
                {
                    model: db.orderItems,
                    as: 'orderItems',
                    include: [
                        {
                            model: db.orderItemPrinting,
                            as: 'printingSelections',
                            attributes: ['side', 'position', 'price', 'designUrl'],
                        },
                    ],
                },
                {
                    model: db.user,
                    as: 'user',
                    attributes: { exclude: ["password", "refreshTokens", "roleId", "isActive", "createdAt", "updatedAt"] }
                },
            ]
        });

        if (!data) return apiResponse.NOT_FOUND({ res, message: messages.ORDER_NOT_FOUND });

        const invoiceDetails = {
            orderNo: data.orderNumber,
            orderDate: moment(data.orderDate).format('DD-MM-YYYY'),
            orderStatus: data.deliveryStatus,
        }
        // The order's own checkout-time address, not the user's account —
        // this used to read user.streetAddress/user.pincode, neither of
        // which exists on the user model, so every invoice ever generated
        // showed a literal "undefined" in the address line.
        const customerDetails = {
            customerName: `${data.user.firstName} ${data.user.lastName}`,
            email: data.email || data.user.email,
            contactNumber: data.phone || data.user.mobileNo,
            address: [data.address_line1, data.suburb, data.state_name, data.postcode, data.country]
                .filter(Boolean)
                .join(', '),
        }
        // The invoice HTML template also renders weight/weightUnit/HSNCODE/
        // SGST/CGST, but orderItems has no such columns and nothing here ever
        // set them — every invoice rendered the literal text "undefined" in
        // those cells. There's no GST/weight data anywhere in the schema to
        // source real values from, so these default to blank rather than
        // inventing tax figures; someone will need to decide whether those
        // fields get added to the product/orderItem model for real.
        const items = data.orderItems.map(item => ({
            itemName: item.productName,
            size: item?.size || '',
            color: item?.color || '',
            weight: item?.weight || '',
            weightUnit: item?.weightUnit || '',
            HSNCODE: item?.HSNCODE || '',
            SGST: item?.SGST || '',
            CGST: item?.CGST || '',
            quantity: item.qty,
            taxAmount: "10% included",
            rate: item.salesPrice,
            total: item.qty * item.salesPrice,
            // Not yet rendered by the invoice HTML template — the template
            // itself needs updating separately to actually display this.
            // Passed through so that follow-up work has the data available
            // rather than needing another round of controller changes.
            printingSelections: (item.printingSelections || []).map(sel => ({
                side: sel.side,
                position: sel.position,
                price: sel.price,
                designUrl: sel.designUrl,
            })),
        }));
        const totalAmount = data.totalAmount
            || data.orderItems.reduce((acc, curr) => acc + (Number(curr?.salesPrice) * Number(curr?.qty)), 0);
        const html = await generateInvoiceHTML({ invoiceDetails, customerDetails, items, totalAmount });
        return res.send(html);
    },
    // Was named deleteCart despite deleting an order — a copy-paste leftover
    // from the cart controller. Also used to be callable by any authenticated
    // user against their own order (usersAllowed:["*"] in the route), letting
    // a customer permanently erase their own purchase history with no audit
    // trail and no "cancelled" status to fall back on. Restricted to admin
    // (route updated to match), same access level as updateDeliveryStatus.
    deleteOrder: async (req, res) => {
        const order = await db.order.findOne({ where: { id: req.params.id } });
        if (!order) return apiResponse.NOT_FOUND({ res, message: messages.ORDER_NOT_FOUND });
        await order.destroy();

        return apiResponse.OK({ res, message: messages.SUCCESS });
    },
    updateOrder: async (req, res) => {
        const order = await db.order.findOne({ where: { id: req.params.id } });
        if (!order) return apiResponse.NOT_FOUND({ res, message: messages.ORDER_NOT_FOUND });
        await order.update(req.body);

        return apiResponse.OK({ res, message: messages.SUCCESS, data: order });
    },
};


// Create a manual order snapshot. Checkout, payments and stock are unchanged.
module.exports.adminCreate = async (req, res) => {
    const { error, value } = adminOrderCreateSchema.validate(req.body, { abortEarly: false });
    if (error) return apiResponse.BAD_REQUEST({
        res, message: messages.ORDER_VALIDATION_ERROR,
        data: { errors: error.details.map(item => item.message) }
    });

    const cents = amount => Math.round(Number(amount || 0) * 100);
    const items = value.items.map(item => ({
        ...item,
        setupFee: item.setupFee || 0,
        lineTotal: (cents(item.unitPrice) * item.totalQty + cents(item.setupFee)) / 100
    }));
    const subtotal = items.reduce((sum, item) => sum + cents(item.unitPrice) * item.totalQty, 0);
    const setup = items.reduce((sum, item) => sum + cents(item.setupFee), 0);
    const discount = cents(value.discountAmount);
    const shipping = cents(value.shippingCost);
    const taxable = subtotal + setup - discount + shipping;
    const tax = Math.round(taxable * 0.1);
    const total = taxable + tax;

    if (
        discount > subtotal + setup ||
        ![subtotal, setup, discount, shipping, taxable, tax, total].every(Number.isSafeInteger) ||
        [subtotal, setup, discount, shipping, tax, total].some(amount => amount > 999999999999)
    ) {
        return apiResponse.BAD_REQUEST({ res, message: messages.ORDER_TOTAL_INVALID });
    }

    const order = await db.order.create({
        orderNumber: `SP-MANUAL-${require("crypto").randomUUID()}`,
        orderDate: new Date().toISOString().slice(0, 10),
        customerName: value.customerName,
        customerEmail: value.customerEmail,
        customerPhone: value.customerPhone,
        companyName: value.companyName,
        shippingAddress: value.shippingAddress,
        billingAddress: value.billingAddress,
        items,
        itemsSubTotal: subtotal / 100,
        setupFeesTotal: setup / 100,
        discountAmount: discount / 100,
        shippingCost: shipping / 100,
        taxAmount: tax / 100,
        totalAmount: total / 100,
        currency: "AUD",
        status: "Pending",
        paymentStatus: "Pending",
        artworkStatus: value.artworkStatus || "Not Required",
        customerNotes: value.customerNotes,
        adminNotes: value.adminNotes
    });
    return apiResponse.OK({
        res, message: messages.ORDER_CREATED, data: serializeOrder(order)
    });
};

// Delete only an unlinked, pending manual order without payment or redemption.
module.exports.adminRemove = async (req, res) => {
    const result = await db.sequelize.transaction(async transaction => {
        const order = await db.order.findByPk(req.params.id, {
            transaction, lock: transaction.LOCK.UPDATE
        });
        if (!order) return "notFound";
        if (
            !order.orderNumber?.startsWith("SP-MANUAL-") ||
            order.userId || order.status !== "Pending" || order.paymentStatus !== "Pending" ||
            order.transactionId || order.stripeSessionId || order.stripePaymentIntentId ||
            order.discountCode
        ) return "notAllowed";

        const redemption = await db.offerRedemption.findOne({
            where: { orderId: String(order.id) }, transaction
        });
        if (redemption) return "notAllowed";
        await order.destroy({ transaction });
        return "deleted";
    });
    if (result === "notFound") return apiResponse.NOT_FOUND({ res, message: messages.ORDER_NOT_FOUND });
    if (result === "notAllowed") return apiResponse.BAD_REQUEST({
        res, message: "Only unpaid pending manual orders can be deleted."
    });
    return apiResponse.OK({ res, message: messages.SUCCESS });
};
