const Joi = require("joi");
const validator = require("../../middleware/validator");

module.exports = {

    toggleActive: validator({
        params: Joi.object({
            productId: Joi.string().required(),
        }),
    }),

    fetch: validator({
        query: Joi.object({
            page: Joi.number().default(1),
            limit: Joi.number().default(100),
            sortBy: Joi.string(),
            sortOrder: Joi.string(),
            search: Joi.string(),
        }),
    }),

};
