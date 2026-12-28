const Joi = require("joi");
const validator = require("../../middleware/validator");

// Matches the dropdowns the frontend currently offers. Extend these lists
// (not application logic) when a new side/position needs to be supported.
const SIDE_OPTIONS = ["front", "back"];
const POSITION_OPTIONS = ["left chest", "right chest", "center chest", "full front", "pocket"];

module.exports = {

    create: validator({
        body: Joi.object({
            productId: Joi.string().uuid().required(),
            side: Joi.string().valid(...SIDE_OPTIONS).required(),
            position: Joi.string().valid(...POSITION_OPTIONS).required(),
            price: Joi.number().min(0).default(0),
        }),
    }),

    update: validator({
        params: Joi.object({
            id: Joi.string().uuid().required(),
        }),
        body: Joi.object({
            side: Joi.string().valid(...SIDE_OPTIONS),
            position: Joi.string().valid(...POSITION_OPTIONS),
            price: Joi.number().min(0),
        }),
    }),

    fetch: validator({
        query: Joi.object({
            productId: Joi.string().uuid().required(),
        }),
    }),

};
