const Joi = require("joi");
const validator = require("../../middleware/validator");

module.exports = {

    create: validator({
        body: Joi.object({
            imageUrls: Joi.array().items(Joi.string()).optional(),
            pdfUrls: Joi.array().items(Joi.string()).optional(),

            weightVariants: Joi.array()
                .items(
                    Joi.object({
                        weight: Joi.string().allow('').optional(),
                        unit: Joi.string()
                            .valid("gm", "kg", "ml", "ltr")
                            .allow('')
                            .optional(),
                        price: Joi.number()
                            .allow('')
                            .optional(),
                        inStock: Joi.boolean().default(true),
                    })
                )
                .optional(),

            categoryId: Joi.string().uuid().required(),
            productName: Joi.string().required(),
            productDescription: Joi.string().allow('', null),
            mrp: Joi.number().optional(),
            salesPrice: Joi.number().optional(),
            inStock: Joi.boolean().default(true),
            isVisible: Joi.boolean().default(true),
            isSizing: Joi.boolean().default(false),
        }),
    }),

    update: validator({
        body: Joi.object({
            imageUrls: Joi.array().items(Joi.string()),
            pdfUrls: Joi.array().items(Joi.string()),
            weightVariants: Joi.array().items(Joi.object()),
            // variants: Joi.array().items(Joi.object()),
            categoryId: Joi.string(),
            subCategoryId: Joi.string(),
            productName: Joi.string(),
            productDescription: Joi.string(),
            mrp: Joi.number(),
            salesPrice: Joi.number(),
            // weight: Joi.number(),
            // weightUnit: Joi.string(),
            inStock: Joi.boolean(),
            isVisible: Joi.boolean(),
            isSizing: Joi.boolean(),
        }),
        params: Joi.object({
            id: Joi.string().required(),
        }),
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
            subCategoryId: Joi.string(),
            inStock: Joi.boolean(),
        }),
    }),


};
