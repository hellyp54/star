const messages = require("../../json/message.json");
const apiResponse = require("../../utils/api.response");
const { db } = require("../../models");
const { Op } = require('sequelize');

module.exports = exports = {

    create: async (req, res) => {
        const productExists = await db.product.findOne({ where: { id: req.body.productId }, raw: true });
        if (!productExists) return apiResponse.NOT_FOUND({ res, message: messages.PRODUCT_NOT_FOUND });

        const banner = await db.banner.create(req.body);
        return apiResponse.OK({ res, message: messages.BANNER_ADDED, data: banner });
    },

    update: async (req, res) => {
        const banner = await db.banner.findOne({ where: { id: req.params.id } });
        if (!banner) return apiResponse.NOT_FOUND({ res, message: messages.BANNER_NOT_FOUND });

        if (req.body.productId) {
            const productExists = await db.product.findOne({ where: { id: req.body.productId }, raw: true });
            if (!productExists) return apiResponse.NOT_FOUND({ res, message: messages.PRODUCT_NOT_FOUND });
        }

        await banner.update(req.body);
        return apiResponse.OK({ res, message: messages.BANNER_UPDATE, data: banner });
    },

    remove: async (req, res) => {
        const banner = await db.banner.findOne({ where: { id: req.params.id }, raw: true });
        if (!banner) return apiResponse.NOT_FOUND({ res, message: messages.BANNER_NOT_FOUND });

        await db.banner.destroy({ where: { id: req.params.id } });
        return apiResponse.OK({ res, message: messages.BANNER_DELETED });
    },

    // Public — no auth. Only returns banners currently inside their
    // startDate/endDate window (that's the whole point of scheduling them),
    // optionally narrowed further by ?bannerFor=. `bannerFor` mirrors the
    // same `xFor=user` pattern the frontend already sends on /product/all
    // (which the backend there ignores entirely) — kept simple on purpose
    // rather than building out audience logic nothing currently needs.
    getList: async (req, res) => {
        const { bannerFor } = req.query;
        const today = new Date().toISOString().slice(0, 10);

        const where = {
            startDate: { [Op.lte]: today },
            endDate: { [Op.gte]: today },
            ...(bannerFor ? { bannerFor } : {}),
        };

        const data = await db.banner.findAll({
            where,
            include: [
                { model: db.product, as: 'product', attributes: ['id', 'productName', 'salesPrice'] },
            ],
            order: [['createdAt', 'DESC']],
        });

        return apiResponse.OK({ res, message: messages.BANNER_FETCHED, data: { count: data.length, data } });
    },

};
