const { db } = require("../models");
const { USER_TYPE } = require("../json/enums.json");
const apiResponse = require("../utils/api.response");
const message = require("../json/message.json");
const { logger } = require("../utils/logger");
const { decodeToken } = require("../utils/utils");

module.exports = {

    auth: ({ isTokenRequired = true, usersAllowed = [] } = {}) => {

        return async (req, res, next) => {

            try {

                // Get access token
                const token = req.header("x-auth-token");

                if (!token && isTokenRequired) {
                    return apiResponse.BAD_REQUEST({
                        res,
                        message: message.TOKEN_REQUIRED
                    });
                }

                if (!token && !isTokenRequired) {
                    return next();
                }

                // Verify access token
                const decoded = decodeToken({
                    token
                });

                // Find user
                const user = await db.user.findOne({

                    where: {
                        id: decoded.id,
                        isActive: true
                    },

                    include: [
                        {
                            model: db.role,
                            as: "role"
                        }
                    ]

                });

                if (!user) {
                    return apiResponse.UNAUTHORIZED({
                        res,
                        message: message.INVALID_TOKEN
                    });
                }

                // Store user information
                req.user = user;

                // Get role
                const roleName = user.role?.name;

                // Check permissions
                if (usersAllowed.length) {

                    if (usersAllowed.includes("*")) {
                        return next();
                    }

                    if (usersAllowed.includes(roleName)) {
                        return next();
                    }

                    return apiResponse.UNAUTHORIZED({
                        res,
                        message: message.UNAUTHORIZED
                    });

                }

                // Default admin-only access
                if (roleName === USER_TYPE.ADMIN) {
                    return next();
                }

                return apiResponse.UNAUTHORIZED({
                    res,
                    message: message.UNAUTHORIZED
                });

            } catch (error) {

                logger.error("AUTH ERROR:", error);

                return apiResponse.UNAUTHORIZED({
                    res,
                    message: message.INVALID_TOKEN
                });

            }

        };

    }

};
  