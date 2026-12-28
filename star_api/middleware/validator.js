const apiResponseponse = require("../utils/api.response");
const { logger } = require("../utils/logger");


module.exports = (schema) => async (req, res, next) => {

    const paths = Object.keys(schema);
    if (!paths.length) return next();
    if (!paths.includes("body") && !paths.includes("query") && !paths.includes("params")) return next();


    for (let path of paths) {

        const dataForValidation = req[path];
        const { value, error } = schema[path].validate(dataForValidation, {
            allowUnknown: false,
            stripUnknown: true,
        });

        if (error) {

            logger.error(`VALIDATION ERROR: ${error}`);
            const context = error?.details;

            // describe().keys only exists on Joi.object() schemas — a schema
            // built with Joi.alternatives() (a field that legitimately accepts
            // more than one shape) has no .keys, and reading it would throw a
            // second, unrelated TypeError here instead of returning the real
            // validation error.
            const describedKeys = schema[path].describe().keys;

            return apiResponseponse.BAD_REQUEST({
                res,
                message: `Validation failed for ${path}.`,
                data: { context, ...(describedKeys ? { fieldsAccepted: Object.keys(describedKeys) } : {}) },
            });

        }

        req[path] = value;
    }

    next();
};
