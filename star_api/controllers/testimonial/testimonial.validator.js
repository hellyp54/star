const Joi = require("joi");
const validator = require("../../middleware/validator");

module.exports = {

    create: validator({
        body: Joi.object({
            userName: Joi.string().optional(),
            userprofession: Joi.string().optional(),
            description: Joi.string().optional(),
            rating: Joi.number().integer().min(1).max(5).required()
        }),
    }),

    updatetestimonial: validator({
        body: Joi.object({
            userName: Joi.string().optional(),
            userprofession: Joi.string().optional(),
            description: Joi.string().optional(),
            rating: Joi.number().integer().min(1).max(5).optional(),
            isApproved: Joi.boolean().optional()
        }),
        params: Joi.object({
            testimonialId: Joi.string().required(),
        }),
    }),

    deleteTestimonial: validator({
        params: Joi.object({
            testimonialId: Joi.string().required(),
        }),
    }),
};