const Joi = require("joi");
const validator = require("../../middleware/validator");
const { ROLE_FOR_SIGNUP } = require("../../json/enums.json");

module.exports = {
    signIn: async (req, res) => {
        try {
            const { email, mobileNo, password, role } = req.body;

            // Find user using email or mobile number
            const user = await db.user.findOne({
                where: email ? { email } : { mobileNo },
                include: [
                    {
                        model: db.role,
                        as: "role"
                    }
                ]
            });

            // Check whether user exists
            if (!user) {
                return apiResponse.NOT_FOUND({
                    res,
                    message: messages.USER_NOT_FOUND
                });
            }

            // Check whether account is active
            if (!user.isActive) {
                return apiResponse.UNAUTHORIZED({
                    res,
                    message: messages.UNAUTHORIZED
                });
            }

            // Check user role
            if (!user.role || user.role.name !== role) {
                return apiResponse.BAD_REQUEST({
                    res,
                    message: messages.INVALID_ROLE
                });
            }

            // Verify password
            const isMatch = await helper.comparePassword({
                password,
                hash: user.password
            });

            if (!isMatch) {
                return apiResponse.BAD_REQUEST({
                    res,
                    message: messages.INVALID_PASSWORD
                });
            }

            // Generate JWT token
            const token = helper.generateToken({
                data: {
                    id: user.id,
                    email: user.email,
                    role: user.role.name
                }
            });

            // Send success response
            return apiResponse.OK({
                res,
                message: "Login successful",
                data: {
                    token,
                    id: user.id,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                    mobileNo: user.mobileNo,
                    role: user.role.name
                }
            });

        } catch (error) {
            console.error("SIGNIN ERROR:", error);

            return apiResponse.CATCH_ERROR({
                res,
                message: messages.INTERNAL_SERVER_ERROR
            });
        }
    },

    signup: validator({
        body: Joi.object({
            firstName: Joi.string().required(),
            lastName: Joi.string().required(),
            password: Joi.string().required(),
            mobileNo: Joi.string().length(10).pattern(/^[0-9]+$/).required(),
            email: Joi.string().email().required(),
            roleType: Joi.string().valid(...Object.values(ROLE_FOR_SIGNUP)).required(),
            city: Joi.string(),
            state: Joi.string(),
        }),
    }),

    signIn: validator({
        body: Joi.object({
            mobileNo: Joi.string().length(10).pattern(/^[0-9]+$/),
            email: Joi.string().email(),
            role: Joi.string().required(),
            password: Joi.string().required(),
        }).or('mobileNo', 'email') // Either mobileNo or email required
    }),

    checkMobileno: validator({
        body: Joi.object({
            mobileNo: Joi.string().length(10).pattern(/^[0-9]+$/).required(),
        }),
    }),

    emailChecker: validator({
        body: Joi.object({
            email: Joi.string().email().required(),
        }),
    }),

    refreshToken: validator({
        params: Joi.object({
            token: Joi.string().required(),
        }),
    }),

    mobileNoChecker: validator({
        body: Joi.object({
            mobileNo: Joi.string().length(10).pattern(/^[0-9]+$/).required(),
        }),
    }),

    // Only requests a reset link now — no longer resets the password
    // directly, so it no longer needs/accepts a new password here.
    forgot: validator({
        body: Joi.object({
            email: Joi.string().email().required(),
        }),
    }),

    resetPasswordWithToken: validator({
        body: Joi.object({
            token: Joi.string().required(),
            newPassword: Joi.string().min(6).required(),
        }),
    }),

    verifyOtp: validator({
        body: Joi.object({
            email: Joi.string().email().required(),
            otp: Joi.string().required(),
        }),
    }),

    changePassword: validator({
        body: Joi.object({
            oldPassword: Joi.string().required(),
            newPassword: Joi.string().required(),
        }),
    }),

    update: validator({
        body: Joi.object({
            mobileNo: Joi.string().length(10).pattern(/^[0-9]+$/),
            email: Joi.string().email(),
            firstName: Joi.string(),
            lastName: Joi.string(),
            city: Joi.string(),
            state: Joi.string(),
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
            firstName: Joi.string(),
            mobileNo: Joi.string(),
            email: Joi.string(),
            isActive: Joi.boolean(),
        }),
    }),
};
