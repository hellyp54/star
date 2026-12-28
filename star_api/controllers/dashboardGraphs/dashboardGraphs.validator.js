const Joi = require("joi");
const validator = require("../../middleware/validator");

module.exports = {

    graphRange: validator({
        query: Joi.object({
            range: Joi.string().valid("week", "month", "year").default("week"),
        }),
    }),

};
