const messages = require("../../json/message.json");
const apiResponse = require("../../utils/api.response");
const { db } = require("../../models");

// Moved out of product.controller.js — the client's requested Postman
// structure lists Reviews as its own section, same treatment as Wishlist.

module.exports = exports = {

    create: async (req, res) => {
        try {
            const product = await db.product.findOne({ where: { id: req.body.productId }, raw: true, nest: true });
            if (!product) return apiResponse.NOT_FOUND({ res, message: messages.PRODUCT_NOT_FOUND });

            const existing = await db.review.findOne({ where: { productId: req.body.productId, userId: req.user.id }, raw: true, nest: true });
            if (existing) return apiResponse.BAD_REQUEST({ res, message: messages.ALREADY_REVIEW_ADDED });

            const review = await db.review.create({
                productId: req.body.productId,
                rating: req.body.rating,
                reviewMessage: req.body.reviewMessage,
                userId: req.user.id,
            });
            return apiResponse.OK({ res, message: messages.REVIEW_ADDED, data: review });
        } catch (error) {
            console.error("Review create error:", error);
            return apiResponse.CATCH_ERROR({ res, message: messages.INTERNAL_SERVER_ERROR, data: { context: error.message } });
        }
    },

    // GET /review/product/:productId — old code exposed this at GET /review/:id
    // where :id meant a productId, while DELETE /review/:id meant a reviewId —
    // same URL shape, two different meanings for :id depending on method.
    // Split into distinct paths so the param name always means one thing.
    getReviewsForProduct: async (req, res) => {
        try {
            let { page, limit, sortBy, sortOrder } = req.query;

            page = parseInt(page) || 1;
            limit = parseInt(limit) || 10;
            sortBy = sortBy || "createdAt";
            sortOrder = sortOrder || "DESC";

            const where = { productId: req.params.productId };

            const data = await db.review.findAll({
                where,
                include: [{
                    model: db.product,
                    as: 'product',
                }],
                limit,
                offset: (page - 1) * limit,
                order: [[sortBy, sortOrder]],
                raw: true,
                nest: true
            });

            const reviews = data.map(review => ({
                id: review.id,
                reviewMessage: review.reviewMessage,
                rating: review.rating,
                userId: review.userId,
                ...review.product,
            }));

            return apiResponse.OK({ res, message: messages.REVIEW_FETCHED, data: { count: await db.review.count({ where }), data: reviews } });
        } catch (error) {
            console.error("Review fetch error:", error);
            return apiResponse.CATCH_ERROR({ res, message: messages.INTERNAL_SERVER_ERROR, data: { context: error.message } });
        }
    },

    delete: async (req, res) => {
        try {
            const review = await db.review.findOne({ where: { id: req.params.id, userId: req.user.id }, raw: true, nest: true });
            if (!review) return apiResponse.NOT_FOUND({ res, message: messages.REVIEW_NOT_FOUND });
            await db.review.destroy({ where: { id: review.id } });

            return apiResponse.OK({ res, message: messages.REVIEW_DELETED });
        } catch (error) {
            console.error("Review delete error:", error);
            return apiResponse.CATCH_ERROR({ res, message: messages.INTERNAL_SERVER_ERROR, data: { context: error.message } });
        }
    },
};
