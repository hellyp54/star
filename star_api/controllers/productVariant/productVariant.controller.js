const messages = require("../../json/message.json");
const apiResponse = require("../../utils/api.response");
const { db } = require("../../models");

module.exports = exports = {

    create: async (req, res) => {
        try {
            const { productId, color, images, sizes } = req.body;

            const product = await db.product.findByPk(productId);
            if (!product) return apiResponse.NOT_FOUND({ res, message: messages.PRODUCT_NOT_FOUND });

            const variant = await db.sequelize.transaction(async (transaction) => {
                const created = await db.productVariant.create(
                    { productId, color, images },
                    { transaction }
                );

                await db.productVariantSize.bulkCreate(
                    sizes.map((s) => ({
                        productVariantId: created.id,
                        size: s.size,
                        stock: s.stock,
                        sold: s.sold,
                    })),
                    { transaction }
                );

                return created;
            });

            const data = await db.productVariant.findByPk(variant.id, {
                include: [{ model: db.productVariantSize, as: "sizes" }],
            });

            return apiResponse.OK({ res, message: "Product variant added", data });
        } catch (error) {
            return apiResponse.CATCH_ERROR({ res, message: error.message });
        }
    },

    update: async (req, res) => {
        try {
            const { id } = req.params;
            const { color, images, sizes } = req.body;

            const variant = await db.productVariant.findByPk(id);
            if (!variant) return apiResponse.NOT_FOUND({ res, message: "Product variant not found" });

            await db.sequelize.transaction(async (transaction) => {
                await variant.update(
                    {
                        ...(color !== undefined && { color }),
                        ...(images !== undefined && { images }),
                    },
                    { transaction }
                );

                if (sizes?.length) {
                    for (const s of sizes) {
                        if (s.id) {
                            // Scoped to this variant so a size row from a
                            // different product/variant can't be hijacked by id.
                            await db.productVariantSize.update(
                                { size: s.size, stock: s.stock, sold: s.sold },
                                { where: { id: s.id, productVariantId: variant.id }, transaction }
                            );
                        } else {
                            await db.productVariantSize.create(
                                { productVariantId: variant.id, size: s.size, stock: s.stock, sold: s.sold },
                                { transaction }
                            );
                        }
                    }
                }
            });

            const data = await db.productVariant.findByPk(id, {
                include: [{ model: db.productVariantSize, as: "sizes" }],
            });

            return apiResponse.OK({ res, message: "Product variant updated", data });
        } catch (error) {
            return apiResponse.CATCH_ERROR({ res, message: error.message });
        }
    },

    fetch: async (req, res) => {
        try {
            const { productId } = req.query;

            const data = await db.productVariant.findAll({
                where: { productId },
                include: [{ model: db.productVariantSize, as: "sizes" }],
                order: [["createdAt", "ASC"]],
            });

            return apiResponse.OK({ res, message: "Product variants fetched", data });
        } catch (error) {
            return apiResponse.CATCH_ERROR({ res, message: error.message });
        }
    },

};
