const Joi = require("joi");
const validator = require("../../middleware/validator");

module.exports = {
    fetchTransactions: validator({
        query: Joi.object({
            limit: Joi.number().integer().min(1).max(100),
            starting_after: Joi.string(),
            start_date: Joi.number().integer(),
            end_date: Joi.number().integer(),
        }),
    }),
};
