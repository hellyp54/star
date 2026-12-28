const messages = require("../../json/message.json");
const apiResponse = require("../../utils/api.response");
const { db } = require("../../models");
const { Op, Sequelize } = require('sequelize');

// Moved out of product.controller.js — the client's requirement asks for
// Wishlist as its own Postman section, and the "no unnecessary duplicate
// APIs" instruction means this should actually move, not just get copied
// alongside the old /product/favourite/* routes. Underlying table is still
// `favourite` (renaming that is a bigger schema change than asked for here),
// but the exposed resource is now a clean /wishlist.
const AVERAGE_RATING_SUBQUERY = Sequelize.literal(`(
    SELECT ROUND(AVG(rating), 2)
    FROM reviews
    WHERE reviews.productId = product.id
)`);

module.exports = exports = {

    create: async (req, res) => {
        try {
            const product = await db.product.findOne({ where: { id: req.params.productId }, raw: true, nest: true });
            if (!product) return apiResponse.NOT_FOUND({ res, message: messages.PRODUCT_NOT_FOUND });

            const existing = await db.favourite.findOne({ where: { productId: req.params.productId, userId: req.user.id }, raw: true, nest: true });
            if (existing) return apiResponse.OK({ res, message: messages.WISHLIST_ADDED, data: existing });

            const wishlistItem = await db.favourite.create({ productId: req.params.productId, userId: req.user.id });
            return apiResponse.OK({ res, message: messages.WISHLIST_ADDED, data: wishlistItem });
        } catch (error) {
            console.error("Wishlist create error:", error);
            return apiResponse.CATCH_ERROR({ res, message: messages.INTERNAL_SERVER_ERROR, data: { context: error.message } });
        }
    },

    getWishlist: async (req, res) => {
        try {
            let { page, limit, sortBy, sortOrder, search } = req.query;

            page = parseInt(page) || 1;
            limit = parseInt(limit) || 10;
            sortBy = sortBy || "createdAt";
            sortOrder = sortOrder || "DESC";

            const where = { userId: req.user.id };

            const data = await db.favourite.findAll({
                where,
                include: [{
                    model: db.product,
                    as: 'product',
                    required: true,
                    where: search ? { productName: { [Op.like]: `%${search}%` } } : undefined,
                    attributes: {
                        include: [[AVERAGE_RATING_SUBQUERY, 'productRating']],
                    },
                }],
                limit,
                offset: (page - 1) * limit,
                order: [[sortBy, sortOrder]],
            });

            const products = data.map(item => item.product);

            // Counted with the same inner join/where as the list above — a plain
            // db.favourite.count({where}) would count rows regardless of whether
            // their product still exists, so a wishlist holding a since-deleted
            // product reported count:1 while data came back empty. Product
            // deletion now cleans up its favourite rows too (see
            // product.controller.js#delete), but this keeps the count accurate
            // even if an orphaned row ever exists for some other reason.
            const count = await db.favourite.count({
                where,
                include: [{
                    model: db.product,
                    as: 'product',
                    required: true,
                    where: search ? { productName: { [Op.like]: `%${search}%` } } : undefined,
                }],
            });

            return apiResponse.OK({ res, message: messages.WISHLIST_FETCHED, data: { count, data: products } });
        } catch (error) {
            console.error("Wishlist fetch error:", error);
            return apiResponse.CATCH_ERROR({ res, message: messages.INTERNAL_SERVER_ERROR, data: { context: error.message } });
        }
    },

    delete: async (req, res) => {
        try {
            const wishlistItem = await db.favourite.findOne({ where: { productId: req.params.productId, userId: req.user.id }, raw: true, nest: true });
            if (!wishlistItem) return apiResponse.NOT_FOUND({ res, message: messages.WISHLIST_NOT_FOUND });
            await db.favourite.destroy({ where: { id: wishlistItem.id } });

            return apiResponse.OK({ res, message: messages.WISHLIST_DELETED });
        } catch (error) {
            console.error("Wishlist delete error:", error);
            return apiResponse.CATCH_ERROR({ res, message: messages.INTERNAL_SERVER_ERROR, data: { context: error.message } });
        }
    },
};
