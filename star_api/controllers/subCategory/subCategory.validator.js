const Joi = require("joi");
const validator = require("../../middleware/validator");

module.exports = {

    create: validator({
        body: Joi.object({
            name: Joi.string().required(),
            categoryId: Joi.string().required(),
            description: Joi.string(),
            image: Joi.string(),
        }),
    }),

    update: validator({
        body: Joi.object({
            name: Joi.string(),
            categoryId: Joi.string(),
            description: Joi.string(),
            image: Joi.string(),
            sequenceNumber: Joi.string().pattern(/^[0-9]+$/)
        }),
        params: Joi.object({
            id: Joi.string().required(),
        }),
    }),

    bulkUpdateSequence: validator({
        body: Joi.object({
            sequenceUpdates: Joi.array().items(
                Joi.object({
                    subCategoryId: Joi.string().guid({ version: 'uuidv4' }).required(),
                    sequenceNumber: Joi.number().integer().required()
                })
            ).required()
        })
    }),

    toggleActive: validator({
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
            categoryId: Joi.string(),
        }),
    }),


};
