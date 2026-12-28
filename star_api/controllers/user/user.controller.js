const messages = require("../../json/message.json");
const apiResponse = require("../../utils/api.response");
const { db } = require("../../models");
const helper = require("../../utils/utils");
const { USER_TYPE: { ADMIN } } = require("../../json/enums.json");
const { logger } = require("../../utils/logger");
const { Op } = require("sequelize");
const crypto = require("crypto");
const emailSender = require("../../email/emailSender");
const sendMail = require("../../utils/mails");
// const emailSender = require("../../email/emailSender");

module.exports = exports = {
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

    signUp: async (req, res) => {
        try {
            // Check whether email already exists
            if (await db.user.findOne({ where: { email: req.body.email } })) {
                return apiResponse.BAD_REQUEST({
                    res,
                    message: messages.EMAIL_ALREADY_EXISTS
                });
            }

            // Find role
            const role = await db.role.findOne({
                where: { name: req.body.roleType }
            });

            if (!role) {
                return apiResponse.BAD_REQUEST({
                    res,
                    message: messages.INVALID_ROLE
                });
            }

            // Create user
            const user = await db.user.create({
                ...req.body,
                roleId: role.id,
                password: await helper.hashPassword({
                    password: req.body.password
                })
            });

            // Welcome email
            const data = [
                {
                    title: "You’re officially IN ✅, Welcome to Teezcot🎉",
                    description: "Welcome to Teezcot! Thank you for registering with us."
                }
            ];

            // Admin notification email
            const userEmailData = [
                {
                    title: "New Member Registered!",
                    description: "A new user has registered. Check your dashboard for details."
                }
            ];

            const adminData = [
                {
                    firstName: "Teezcot",
                    lastName: "Apparel Solutions",
                    email: "contact@teezcot.com.au"
                }
            ];

            // Send emails separately so email errors don't affect signup
            try {
                await emailSender(req.body, data, "simple");
            } catch (emailError) {
                console.error(
                    "USER WELCOME EMAIL ERROR:",
                    emailError.response?.data || emailError.message
                );
            }

            try {
                await emailSender(adminData, userEmailData, "simple");
            } catch (emailError) {
                console.error(
                    "ADMIN NOTIFICATION EMAIL ERROR:",
                    emailError.response?.data || emailError.message
                );
            }

            // Return success even if email sending fails
            return apiResponse.OK({
                res,
                message: messages.USER_SIGNED_UP_SUCCESSFULLY,
                data: {
                    id: user.id,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email
                }
            });

        } catch (error) {
            console.error("SIGNUP ERROR:", error);

            return apiResponse.CATCH_ERROR({
                res,
                message: messages.INTERNAL_SERVER_ERROR
            });
        }
    },

    // Previously this reset the password directly given only an email —
    // zero proof the requester actually owns that inbox. Now sends a
    // time-limited reset link instead; the actual reset happens in
    // resetPasswordWithToken below, only once that link is clicked.
    //
    // Always returns the same generic response whether or not the email is
    // registered — telling a caller "no account with that email" here would
    // let anyone check which emails have accounts on this site.
    forgotPassword: async (req, res) => {
        try {
            const { email } = req.body;
            const user = await db.user.findOne({ where: { email, isActive: 1 } });

            if (user) {
                await db.passwordResetToken.destroy({ where: { userId: user.id } });

                const token = crypto.randomBytes(32).toString("hex");
                await db.passwordResetToken.create({
                    userId: user.id,
                    token,
                    expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
                });

                const resetLink = `${process.env.FRONTEND_RESET_PASSWORD_URL}?token=${token}`;
                const data = [{
                    title: "Reset your password",
                    description: `We received a request to reset your password. This link expires in 1 hour and can only be used once: <a href="${resetLink}">${resetLink}</a>. If you didn't request this, you can safely ignore this email.`,
                }];

                try {
                    await emailSender(user, data, "simple");
                } catch (error) {
                    console.error("Password reset email failed:", error?.response?.data || error.message);
                }
            }

            return apiResponse.OK({ res, message: messages.PASSWORD_RESET_LINK_SENT });
        } catch (error) {
            logger.error("forgotPassword error: ", error);
            return apiResponse.CATCH_ERROR({ res, message: messages.INTERNAL_SERVER_ERROR });
        }
    },

    resetPasswordWithToken: async (req, res) => {
        try {
            const { token, newPassword } = req.body;

            const resetToken = await db.passwordResetToken.findOne({ where: { token } });
            if (!resetToken) return apiResponse.BAD_REQUEST({ res, message: messages.INVALID_RESET_TOKEN });

            if (resetToken.expiresAt.getTime() < Date.now()) {
                await resetToken.destroy();
                return apiResponse.BAD_REQUEST({ res, message: messages.RESET_TOKEN_EXPIRED });
            }

            await db.user.update(
                { password: await helper.hashPassword({ password: newPassword }) },
                { where: { id: resetToken.userId } }
            );

            // Single use — gone whether it succeeded or the user retries.
            await resetToken.destroy();

            return apiResponse.OK({ res, message: messages.PASSWORD_RESET_SUCCESS });
        } catch (error) {
            logger.error("resetPasswordWithToken error: ", error);
            return apiResponse.CATCH_ERROR({ res, message: messages.INTERNAL_SERVER_ERROR });
        }
    },


    verifyOtp: async (req, res) => {
        const otpRecord = await db.otp.findOne({ where: { email: req.body.email, otp: req.body.otp }, raw: true, nest: true });
        if (!otpRecord) return apiResponse.BAD_REQUEST({ res, message: messages.INVALID_OTP });

        if (Date.now() > otpRecord.expireAt)
            return apiResponse.BAD_REQUEST({ res, message: messages.OTP_EXPIRED });

        await db.otp.destroy({ where: { email: req.body.email } });

        const user = await db.user.findOne({ where: { email: req.body.email }, include: [{ model: db.role, as: "role" }], raw: true, nest: true });
        if (!user) return apiResponse.NOT_FOUND({ res, message: messages.USER_NOT_FOUND });

        const token = helper.generateToken({ data: { id: user.id, role: user.roleType } });

        return apiResponse.OK({ res, message: messages.OTP_VERIFIED, data: token });
    },

    resetPassword: async (req, res) => {
        const user = await db.user.findOne({ where: { id: req.user.id }, raw: true, nest: true });
        if (!user) return apiResponse.NOT_FOUND({ res, message: messages.USER_NOT_FOUND });

        await db.user.update(
            { password: await helper.hashPassword({ password: req.body.newPassword }) },
            { where: { id: req.user.id } }
        );

        return apiResponse.OK({ res, message: messages.PASSWORD_RESET_SUCCESS });
    },

    changePassword: async (req, res) => {
        const user = await db.user.findOne({ where: { id: req.user.id }, raw: true, nest: true });
        if (!user) return apiResponse.NOT_FOUND({ res, message: messages.USER_NOT_FOUND });

        const isMatch = await helper.comparePassword({ password: req.body.oldPassword, hash: user.password });
        if (!isMatch) return apiResponse.BAD_REQUEST({ res, message: messages.INVALID_PASSWORD });

        await db.user.update(
            { password: await helper.hashPassword({ password: req.body.newPassword }) },
            { where: { id: req.user.id } }
        );

        return apiResponse.OK({ res, message: messages.PASSWORD_CHANGED_SUCCESS });
    },

    getUserProfile: async (req, res) => {
        const user = await db.user.findOne({
            where: { id: req.user.id },
            attributes: { exclude: ["password", "refreshTokens", "updatedAt"] },
            raw: true,
            nest: true
        });

        if (!user) return apiResponse.NOT_FOUND({ res, message: messages.USER_NOT_FOUND });

        return apiResponse.OK({ res, message: messages.USER_FETCHED, data: user });
    },

    updateProfile: async (req, res) => {
        const user = await db.user.findOne({ where: { id: req.user.id } });
        if (!user) return apiResponse.NOT_FOUND({ res, message: messages.USER_NOT_FOUND });

        if (req.body.email && await db.user.findOne({ where: { email: req.body.email, id: { [Op.ne]: req.user.id } } })) {
            return apiResponse.DUPLICATE_VALUE({ res, message: messages.EMAIL_ALREADY_EXISTS });
        }

        await user.update(req.body);

        const { password, refreshTokens, ...safeUser } = user.toJSON();
        return apiResponse.OK({ res, message: messages.USER_PROFILE_UPDATED, data: safeUser });
    },

    deleteProfile: async (req, res) => {
        const user = await db.user.findOne({ where: { id: req.user.id }, raw: true, nest: true });
        if (!user) return apiResponse.NOT_FOUND({ res, message: messages.USER_NOT_FOUND });

        await db.user.destroy({ where: { id: req.user.id } });

        return apiResponse.OK({ res, message: messages.USER_DELETED });
    },

    // Admin Routes
    // Its own validator (VALIDATOR.fetch) already accepts page/limit/sortBy/
    // sortOrder/search, but none of it was ever applied here — this returned
    // every user in the database, unbounded, on every call.
    listUsers: async (req, res) => {
        let { page, limit, sortBy, sortOrder, search, id, firstName, mobileNo, email, isActive } = req.query;

        page = parseInt(page) || 1;
        limit = parseInt(limit) || 10;
        sortBy = sortBy || "createdAt";
        sortOrder = sortOrder || "DESC";

        const where = { ...(id && { id }), ...(firstName && { firstName }), ...(mobileNo && { mobileNo }), ...(email && { email }), ...(isActive !== undefined && { isActive }) };
        if (search) where[Op.or] = [
            { firstName: { [Op.like]: `%${search}%` } },
            { lastName: { [Op.like]: `%${search}%` } },
            { email: { [Op.like]: `%${search}%` } },
            { mobileNo: { [Op.like]: `%${search}%` } },
        ];

        const { rows: users, count } = await db.user.findAndCountAll({
            where,
            attributes: { exclude: ["password", "refreshTokens", "roleId"] },
            limit,
            offset: (page - 1) * limit,
            order: [[sortBy, sortOrder]],
        });

        return apiResponse.OK({ res, message: messages.USERS_LIST_FETCHED_SUCCESS, data: { count, data: users } });
    },

    // Was named deleteUser and wired to PUT /toggleActive/:id — despite the
    // route name promising a reversible on/off switch (the user model has an
    // isActive column made exactly for this), it permanently hard-deleted the
    // account. Same copy-paste-naming pattern as the earlier deleteCart/
    // deleteOrder bug. Orders don't even have a foreign key back to users
    // (constraints: false on that association), so this was silently
    // orphaning order history too. Now actually toggles isActive.
    toggleUserActive: async (req, res) => {
        const user = await db.user.findOne({ where: { id: req.params.id } });
        if (!user) return apiResponse.NOT_FOUND({ res, message: messages.USER_NOT_FOUND });

        await user.update({ isActive: !user.isActive });

        return apiResponse.OK({ res, message: messages.USER_PROFILE_UPDATED, data: { id: user.id, isActive: user.isActive } });
    },

    dashboardCounts: async (req, res) => {
        const data = {
            userCount: await db.user.count(),
            roleCount: await db.role.count(),
        };
        return apiResponse.OK({ res, message: messages.DASHBOARD_COUNT_SUCCESS, data });
    },


    refreshToken: async (req, res) => {

        try {

            const { token } = req.params;

            if (!token) {
                return apiResponse.BAD_REQUEST({
                    res,
                    message: messages.TOKEN_REQUIRED
                });
            }

            // Verify refresh token
            let decoded;

            try {

                decoded = helper.decodeToken({
                    token,
                    isRefresh: true
                });

            } catch (error) {

                return apiResponse.UNAUTHORIZED({
                    res,
                    message: messages.INVALID_TOKEN
                });

            }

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
                    message: messages.INVALID_TOKEN
                });
            }

            // Compare saved refresh token
            if (user.refreshTokens !== token) {
                return apiResponse.UNAUTHORIZED({
                    res,
                    message: messages.UNAUTHORIZED
                });
            }

            // Generate new access token
            const accessToken = helper.generateToken({

                data: {
                    id: user.id,
                    email: user.email,
                    role: user.role.name
                }

            });

            return apiResponse.OK({

                res,

                message: messages.ACCESSS_TOKEN_GET_SUCCESSFULLY,

                data: {
                    accessToken
                }

            });

        } catch (error) {

            logger.error("Refresh Token Error:", error);

            return apiResponse.CATCH_ERROR({
                res,
                message: messages.INTERNAL_SERVER_ERROR
            });

        }

    },

};
