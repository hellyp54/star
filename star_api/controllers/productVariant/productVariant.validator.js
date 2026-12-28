const Joi = require("joi");
const validator = require("../../middleware/validator");

// Matches the dropdown the frontend currently offers. Extend this list (not
// application logic) when a new size needs to be supported.
const SIZE_OPTIONS = [
    "2", "4", "6", "8", "10",
    "xs", "s", "m", "l", "xl", "2xl", "3xl", "4xl", "5xl", "6xl",
];

const sizeEntry = Joi.object({
    id: Joi.string().uuid().optional(), // present on update = touch this row, absent = create a new one
    size: Joi.string().valid(...SIZE_OPTIONS).allow(null),
    stock: Joi.number().integer().min(0).default(0),
    sold: Joi.number().integer().min(0).default(0),
});

module.exports = {

    create: validator({
        body: Joi.object({
            productId: Joi.string().uuid().required(),
            color: Joi.string().allow(null, ""),
            images: Joi.array().items(Joi.string()).default([]),
            sizes: Joi.array().items(sizeEntry).min(1).required(),
        }),
    }),

    update: validator({
        params: Joi.object({
            id: Joi.string().uuid().required(),
        }),
        body: Joi.object({
            color: Joi.string().allow(null, ""),
            images: Joi.array().items(Joi.string()),
            sizes: Joi.array().items(sizeEntry),
        }),
    }),

    fetch: validator({
        query: Joi.object({
            productId: Joi.string().uuid().required(),
        }),
    }),

};
