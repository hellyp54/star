const Joi = require("joi");
const validator = require("../../middleware/validator");

// 10,000 units on a single cart line is far beyond any realistic order and
// exists purely to reject absurd/garbage values (confirmed live: without an
// upper bound, 999999999 was accepted and stored as-is).
const MAX_CART_QTY = 10000;

const printingSelectionSchema = Joi.object({
    printingOptionId: Joi.string().uuid().required(),
    designUrl: Joi.string().allow(null, "").optional(),
});

const cartItemSchema = Joi.object({
    productId: Joi.string().required(),
    qty: Joi.number().integer().min(1).max(MAX_CART_QTY).default(1),
    images: Joi.array().items(Joi.string()).optional(),
    // Both optional — a plain, non-variant product (every product today)
    // omits these entirely and behaves exactly as before.
    productVariantSizeId: Joi.string().uuid().optional(),
    printingSelections: Joi.array().items(printingSelectionSchema).optional(),
});

module.exports = {

    toggleActive: validator({
        params: Joi.object({
            id: Joi.string().required(),
        }),
    }),

    // createCart had no validator wired to its route at all — qty accepted
    // 0 (silently became 1 via `|| 1`), negative numbers (accepted as-is,
    // since only 0/NaN/null/'' are falsy — -1 is not), strings, and anything
    // else with zero rejection. Confirmed live: a handful of malformed
    // requests corrupted a real cart row to qty: 999999900. Accepts either
    // the single-item shape or an array of items, matching what the
    // controller already branches on.
    create: validator({
        body: Joi.alternatives().try(
            cartItemSchema,
            Joi.array().items(cartItemSchema).min(1),
        ),
    }),

    // Same missing constraint as create — qty here had no min/integer check.
    update: validator({
        body: Joi.object({
            qty: Joi.number().integer().min(1).max(MAX_CART_QTY),
        }),
        params: Joi.object({
            id: Joi.string().required(),
        }),
    }),
    fetch: validator({
        query: Joi.object({
            page: Joi.number().default(1),
            limit: Joi.number().default(100),
            sortBy: Joi.string(),
            sortOrder: Joi.string(),
            id: Joi.string(),
            search: Joi.string(),
        }),
    }),


};
