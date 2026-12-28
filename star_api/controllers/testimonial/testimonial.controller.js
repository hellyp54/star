const messages = require("../../json/message.json");
const apiResponse = require("../../utils/api.response");
const { db } = require("../../models");
const { USER_TYPE: { ADMIN } } = require("../../json/enums.json");
const { logger } = require("../../utils/logger");
const { Op } = require("sequelize");

module.exports = exports = {

    create: async (req, res) => {
        try {
            const createTestimonial = await db.testimonial.create(req.body);

            return apiResponse.OK({
                res,
                message: messages.TESTIMONIAL_ADDED,
                data: createTestimonial
            });
        } catch (error) {
            logger.error("Server Error: ", error);
            return apiResponse.CATCH_ERROR({
                res,
                message: messages.INTERNAL_SERVER_ERROR
            });
        }
    },
    updatetestimonial: async (req, res) => {
        try {

            const testimonial = await db.testimonial.findByPk(req.params.testimonialId);

            if (!testimonial) {
                return apiResponse.BAD_REQUEST({
                    res,
                    message: messages.TESTIMONIAL_NOT_FOUND
                });
            }
            await testimonial.update(req.body);

            return apiResponse.OK({
                res,
                message: messages.TESTIMONIAL_UPDATE,
                data: testimonial
            })

        } catch (error) {
            logger.error("Server Error: ", error);
            return apiResponse.CATCH_ERROR({
                res,
                message: messages.INTERNAL_SERVER_ERROR
            });
        }
    },
    getApprovedTestimonials: async (req, res) => {
        try {
            let { page, limit, sortBy, sortOrder, search, rating } = req.query;

            page = parseInt(page) || 1;
            limit = parseInt(limit) || 10;
            sortBy = sortBy || "createdAt";
            sortOrder = sortOrder || "DESC";

            const where = {
                isApproved: true,
            };

            if (search) {
                where[Op.or] = [
                    { userName: { [Op.like]: `%${search}%` } },
                ];
            }
            if (rating) {
                where.rating = rating;
            }

            const { count, rows } = await db.testimonial.findAndCountAll({
                where,
                limit,
                offset: (page - 1) * limit,
                order: [[sortBy, sortOrder]],
            });

            return apiResponse.OK({
                res,
                message: messages.TESTIMONIAL_FETCHED,
                data: {
                    total: count,
                    page,
                    limit,
                    testimonial: rows,
                },
            });
        } catch (error) {
            logger.error("Server Error: ", error);
            return apiResponse.CATCH_ERROR({
                res,
                message: messages.INTERNAL_SERVER_ERROR
            });
        }
    },
    getTestimonials: async (req, res) => {
        try {
            const testimonial = await db.testimonial.findAll();
            console.log("Testimonial📢📢", await db.testimonial.findAll())
            return apiResponse.OK({
                res,
                message: messages.TESTIMONIAL_FETCHED,
                data: testimonial,
            });
        } catch (error) {
            logger.error("Server Error: ", error);
            return apiResponse.CATCH_ERROR({
                res,
                message: messages.INTERNAL_SERVER_ERROR
            });
        }
    },
    deleteTestimonial: async (req, res) => {
        try {
            const testimonial = await db.testimonial.findByPk(req.params.testimonialId);
            if (!testimonial) {
                return apiResponse.BAD_REQUEST({
                    res,
                    message: messages.TESTIMONIAL_NOT_FOUND
                });
            }
            await testimonial.destroy();

            return apiResponse.OK({
                res,
                message: messages.TESTIMONIAL_DELETED
            });

        } catch (error) {
            logger.error("Server Error: ", error);
            return apiResponse.CATCH_ERROR({
                res,
                message: messages.INTERNAL_SERVER_ERROR
            });
        }
    },

};
