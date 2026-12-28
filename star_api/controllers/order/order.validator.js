const Joi = require("joi");

const money = Joi.number()
    .min(0)
    .max(9999999.99)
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
    })
    .allow(null, "");

const adminOrderUpdateSchema = Joi.object({
    status: Joi.string().valid(
        "Pending",
        "Proof Pending",
        "In Production",
        "Shipped",
        "Out for Delivery",
        "Delivered",
        "Cancelled"
    ),

    artworkStatus: Joi.string().valid(
        "Not Required",
        "Awaiting Artwork",
        "Proof Sent",
        "Approved"
    ),

    courierName: Joi.string().max(100).allow("", null),
    trackingNumber: Joi.string().max(100).allow("", null),

    dispatchedDate: dateSchema,
    estimatedDeliveryDate: dateSchema,

    adminNotes: Joi.string().max(10000).allow("", null)
}).min(1);

// Create order with optional uploaded image
const adminOrderCreateSchema = Joi.object({
    customerName: Joi.string().trim().max(150).required(),
    customerEmail: Joi.string().trim().email().max(254).required(),
    customerPhone: Joi.string().max(40).allow(""),
    companyName: Joi.string().max(200).allow(""),
    shippingAddress: Joi.string().max(2000).allow(""),
    billingAddress: Joi.string().max(2000).allow(""),

    items: Joi.array()
        .min(1)
        .max(100)
        .items(
            Joi.object({
                sku: Joi.string().max(100).allow(""),
                name: Joi.string().trim().max(255).required(),
                image: Joi.string().max(2000).allow("", null),
                totalQty: Joi.number().integer().min(1).max(100000).required(),
                unitPrice: money.greater(0).required(),
                setupFee: money,
                colour: Joi.string().max(100).allow(""),
                decoration: Joi.string().max(200).allow("")
            })
        )
        .required(),

    discountAmount: money,
    shippingCost: money,

    artworkStatus: Joi.string().valid(
        "Not Required",
        "Awaiting Artwork",
        "Proof Sent",
        "Approved"
    ),

    customerNotes: Joi.string().max(10000).allow(""),
    adminNotes: Joi.string().max(10000).allow("")
});

module.exports = {
    adminOrderUpdateSchema,
    adminOrderCreateSchema
};