const messages = require("../../json/message.json");
const apiResponse = require("../../utils/api.response");
const { db } = require("../../models");
const { USER_TYPE: { ADMIN } } = require("../../json/enums.json");
const { Op, Sequelize } = require('sequelize');

// Shared across every product-listing endpoint below. Previously each one
// redefined the same rating subquery and built the favourite-check subquery by
// interpolating req.user.id directly into raw SQL (`userId = '${req?.user?.id}'`)
// — unsafe string-building even though today's value is always a DB-verified
// UUID, not raw user input. sequelize.escape() makes it actually safe, and
// isFavouriteSubQuery(undefined) — the isTokenRequired:false routes — now
// returns a plain 0 instead of embedding the literal string "undefined".
const AVERAGE_RATING_SUBQUERY = Sequelize.literal(`(
    SELECT ROUND(AVG(rating), 2)
    FROM reviews
    WHERE reviews.productId = product.id
)`);

function isFavouriteSubQuery(userId) {
    if (!userId) return Sequelize.literal('0');
    return Sequelize.literal(`(
        SELECT COUNT(*)
        FROM favourites
        WHERE favourites.productId = product.id AND favourites.userId = ${db.sequelize.escape(userId)}
    )`);
}

module.exports = exports = {

    create: async (req, res) => {
        try {
            const {
                categoryId,
                weightVariants,
                imageUrls,
                pdfUrls,
                productName,
                productDescription,
                mrp,
                salesPrice,
                inStock,
                isVisible,
                isSizing
            } = req.body;

            const categoryExists = await db.category.findOne({
                where: { id: categoryId }
            });

            if (!categoryExists) {
                return apiResponse.NOT_FOUND({
                    res,
                    message: messages.CATEGORY_NOT_FOUND
                });
            }

            const product = await db.product.create({
                categoryId,
                imageUrls,
                pdfUrls,
                weightVariants,
                productName,
                productDescription,
                mrp,
                salesPrice,
                inStock,
                isVisible,
                isSizing
            });

            return apiResponse.OK({
                res,
                message: messages.PRODUCT_ADDED,
                data: product
            });

        } catch (error) {
            console.error("Create Product Error:", error);

            return apiResponse.BAD_REQUEST({
                res,
                message: "Failed to create product",
                data: { context: error.message }
            });
        }
    },


    update: async (req, res) => {
        const product = await db.product.findOne({ where: { id: req.params.id } });
        if (!product) return apiResponse.NOT_FOUND({ res, message: messages.PRODUCT_NOT_FOUND });

        await product.update(req.body);
        return apiResponse.OK({ res, message: messages.PRODUCT_UPDATE, data: product });
    },


    getProduct: async (req, res) => {
        try {
            let { page, limit, sortBy, sortOrder, search, ...query } = req.query;

            page = parseInt(page) || 1;
            limit = parseInt(limit) || 10;
            sortBy = sortBy || "createdAt";
            sortOrder = sortOrder || "DESC";

            // Apply search filter if provided
            if (search) {
                query = {
                    ...query,
                    productName: { [Op.like]: `%${search}%` }
                };
            }

            // Add visibility filter
            query = { ...query, isVisible: true };

            // Fetch products with filters. findAndCountAll (rather than a
            // separate findAll + count) guarantees the count and the returned
            // page use the exact same WHERE clause — searchProduct and
            // getProductListForAdmin below used to count with a different
            // filter than the one actually applied to the list, so the
            // reported total didn't match what was returned.
            const { rows: data, count: totalCount } = await db.product.findAndCountAll({
                where: query,
                attributes: {
                    include: [
                        [AVERAGE_RATING_SUBQUERY, 'productRating'],
                        [isFavouriteSubQuery(req?.user?.id), 'isFavourite'],
                    ],
                },
                include: [
                    {
                        model: db.category,
                        as: 'category',
                        attributes: ['id', 'name'],
                    },
                ],
                distinct: true,
                limit,
                offset: (page - 1) * limit,
                order: [[sortBy, sortOrder]],
            });

            // Convert isFavourite count to boolean
            data.forEach(product => {
                product.dataValues.isFavourite = !!product.dataValues.isFavourite;
            });

            return apiResponse.OK({
                res,
                message: messages.PRODUCT_FETCHED,
                data: { count: totalCount, data },
            });

        } catch (error) {
            console.error("Error fetching products:", error);
            return apiResponse.CATCH_ERROR({ res, message: messages.INTERNAL_SERVER_ERROR, data: { context: error.message } });
        }
    },

    searchProduct: async (req, res) => {
        let { page, limit, sortBy, sortOrder, search, ...query } = req.query;

        page = parseInt(page) || 1;
        limit = parseInt(limit) || 10;
        sortBy = sortBy || "createdAt";
        sortOrder = sortOrder || "DESC";
        search ? query = { ...query, productName: { [Op.like]: `%${search}%` } } : ""

        // Same visibility filter /product/all already applies — this public
        // search endpoint was missing it, so a hidden/draft product an admin
        // marked isVisible:false was still findable through search.
        query = { ...query, isVisible: true };

        const { rows: data, count: totalCount } = await db.product.findAndCountAll({
            where: { ...query },
            attributes: {
                include: [
                    [AVERAGE_RATING_SUBQUERY, 'productRating'],
                    [isFavouriteSubQuery(req?.user?.id), 'isFavourite'],
                ],
            },
            limit,
            offset: (page - 1) * limit,
            order: [[sortBy, sortOrder]],
        });
        data.forEach(product => {
            product.dataValues.isFavourite = !!product.dataValues.isFavourite;
        });
        return apiResponse.OK({ res, message: messages.PRODUCT_FETCHED, data: { count: totalCount, data } });
    },

    getProductById: async (req, res) => {
        const data = await db.product.findOne({
            where: { id: req.params.id },
            attributes: {
                include: [
                    [AVERAGE_RATING_SUBQUERY, 'productRating'],
                    [isFavouriteSubQuery(req?.user?.id), 'isFavourite'],
                ],
            },
            include: [
                {
                    model: db.category,
                    as: 'category',
                    attributes: ['id', 'name']
                },
                {
                    model: db.productVariant,
                    as: 'variants',
                    where: { isActive: true },
                    required: false,
                    include: [{ model: db.productVariantSize, as: 'sizes' }],
                },
                {
                    model: db.printingOption,
                    as: 'printingOptions',
                    where: { isActive: true },
                    required: false,
                },
            ],
        });
        if (!data) return apiResponse.NOT_FOUND({ res, message: messages.PRODUCT_NOT_FOUND });
        // isFavourite is a raw literal subquery column, not a real model
        // attribute — assigning straight to `data.isFavourite` doesn't reach
        // the JSON Sequelize actually serializes (dataValues does).
        data.dataValues.isFavourite = data.dataValues.isFavourite > 0;
        return apiResponse.OK({ res, message: messages.PRODUCT_FETCHED, data });
    },
    getProductListForAdmin: async (req, res) => {
        let { page, limit, sortBy, sortOrder, search, ...query } = req.query;

        page = parseInt(page) || 1;
        limit = parseInt(limit) || 10;
        sortBy = sortBy || "createdAt";
        sortOrder = sortOrder || "DESC";
        search ? query = { ...query, productName: { [Op.like]: `%${search}%` } } : ""

        const { rows: data, count: totalCount } = await db.product.findAndCountAll({
            where: query,
            attributes: {
                include: [
                    [AVERAGE_RATING_SUBQUERY, 'productRating'],
                    [isFavouriteSubQuery(req?.user?.id), 'isFavourite'],
                ],
            },
            include: [
                {
                    model: db.category,
                    as: 'category',
                    attributes: ['id', 'name']
                }
            ],
            distinct: true,
            limit,
            offset: (page - 1) * limit,
            order: [[sortBy, sortOrder]],
        });
        data.forEach(product => {
            product.dataValues.isFavourite = !!product.dataValues.isFavourite;
        });

        return apiResponse.OK({ res, message: messages.PRODUCT_FETCHED, data: { count: totalCount, data } });
    },

    delete: async (req, res) => {
        const product = await db.product.findOne({ where: { id: req.params.id }, raw: true, nest: true });
        if (!product) return apiResponse.NOT_FOUND({ res, message: messages.PRODUCT_NOT_FOUND });
        await db.product.destroy({ where: { id: req.params.id } });

        // product→favourite has constraints:false (no real foreign key), unlike
        // cart/order which do block deletion. Nothing stopped a product from
        // being deleted while still wishlisted, leaving a dangling favourites
        // row behind forever — confirmed live: GET /wishlist returned
        // count:1, data:[] for a wishlist holding a since-deleted product.
        await db.favourite.destroy({ where: { productId: req.params.id } });

        return apiResponse.OK({ res, message: messages.PRODUCT_DELETED });
    },
};
