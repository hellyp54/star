const Joi = require("joi");
const validator = require("../../middleware/validator");
module.exports = {

    // CREATE HOLIDAY
    createHoliday: validator({
        body: Joi.object({
            holidayName: Joi.string().required(),
            holidayDate: Joi.date().required(),
            holidayType: Joi.string().required(),

            image: Joi.object({
                path: Joi.string().required(),
                relativePath: Joi.string().required()
            }).required(),

            description: Joi.string().allow("").optional()
        })
    }),

    // VALIDATE HOLIDAY ID
    holidayId: validator({
        params: Joi.object({
            id: Joi.string().required()
        })
    }),

    // UPDATE HOLIDAY
    updateHoliday: validator({
        params: Joi.object({
            id: Joi.string().required()
        }),

        body: Joi.object({
            holidayName: Joi.string().optional(),
            holidayDate: Joi.date().optional(),
            holidayType: Joi.string().optional(),

            image: Joi.object({
                path: Joi.string().required(),
                relativePath: Joi.string().required()
            }).optional(),

            description: Joi.string().allow("").optional()
        }).min(1)
    })

};