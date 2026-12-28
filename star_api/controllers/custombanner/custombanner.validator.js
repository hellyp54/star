const Joi = require("joi");
const validator = require("../../middleware/validator");

module.exports = {

    create: validator({
        body: Joi.object({
            productId: Joi.string().guid({ version: 'uuidv4' }).required(),
            imageUrl: Joi.string().required(),
            startDate: Joi.date().required(),
            endDate: Joi.date().min(Joi.ref('startDate')).required(),
            bannerFor: Joi.string(),
        }),
    }),

    update: validator({
        body: Joi.object({
            productId: Joi.string().guid({ version: 'uuidv4' }),
            imageUrl: Joi.string(),
            startDate: Joi.date(),
            endDate: Joi.date(),
            bannerFor: Joi.string(),
        }),
        params: Joi.object({
            id: Joi.string().required(),
        }),
    }),

    remove: validator({
        params: Joi.object({
            id: Joi.string().required(),
        }),
    }),

    fetch: validator({
        query: Joi.object({
            bannerFor: Joi.string(),
        }),
    }),

};
