const messages = require("../../json/message.json");
const apiResponse = require("../../utils/api.response");
const { db } = require("../../models");

module.exports = exports = {

    create: async (req, res) => {
        try {
            const { productId, side, position, price } = req.body;

            const product = await db.product.findByPk(productId);
            if (!product) return apiResponse.NOT_FOUND({ res, message: messages.PRODUCT_NOT_FOUND });

            const data = await db.printingOption.create({
                productId,
                categoryId: product.categoryId,
                side,
                position,
                price,
            });

            return apiResponse.OK({ res, message: "Printing position added", data });
        } catch (error) {
            return apiResponse.CATCH_ERROR({ res, message: error.message });
        }
    },

    update: async (req, res) => {
        try {
            const { id } = req.params;
            const { side, position, price } = req.body;

            const option = await db.printingOption.findByPk(id);
            if (!option) return apiResponse.NOT_FOUND({ res, message: "Printing position not found" });

            await option.update({
                ...(side !== undefined && { side }),
                ...(position !== undefined && { position }),
                ...(price !== undefined && { price }),
            });

            return apiResponse.OK({ res, message: "Printing position updated", data: option });
        } catch (error) {
            return apiResponse.CATCH_ERROR({ res, message: error.message });
        }
    },

    fetch: async (req, res) => {
        try {
            const { productId } = req.query;

            const data = await db.printingOption.findAll({
                where: { productId, isActive: true },
                order: [["createdAt", "ASC"]],
            });

            return apiResponse.OK({ res, message: "Printing positions fetched", data });
        } catch (error) {
            return apiResponse.CATCH_ERROR({ res, message: error.message });
        }
    },

};
