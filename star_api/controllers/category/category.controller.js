const messages = require("../../json/message.json");
const apiResponse = require("../../utils/api.response");
const { db } = require("../../models");
const { USER_TYPE: { ADMIN } } = require("../../json/enums.json");
const { Op, Sequelize } = require('sequelize');


module.exports = exports = {

    create: async (req, res) => {
        try {
            //Get current max sequence number
            const maxSeq = await db.category.max('sequenceNumber');
            const nextSeq = (maxSeq || 0) + 1;

            const categoryData = {
                ...req.body,
                sequenceNumber: nextSeq,
            };

            const category = await db.category.create(categoryData);
            return apiResponse.OK({ res, message: messages.CATEGORY_ADDED, data: category });
        } catch (error) {
            console.error("Category create error:", error);
            return apiResponse.CATCH_ERROR({ res, message: messages.INTERNAL_SERVER_ERROR, data: { context: error.message } });
        }
    },


    update: async (req, res) => {
        try {
            const category = await db.category.findOne({ where: { id: req.params.id } });
            if (!category) return apiResponse.NOT_FOUND({ res, message: messages.CATEGORY_NOT_FOUND });

            await category.update(req.body);
            return apiResponse.OK({ res, message: messages.CATEGORY_UPDATE, data: category });
        } catch (error) {
            console.error("Category update error:", error);
            return apiResponse.CATCH_ERROR({ res, message: messages.INTERNAL_SERVER_ERROR, data: { context: error.message } });
        }
    },


    getCategory: async (req, res) => {
        try {
            let { page, limit, sortBy, sortOrder, search, ...query } = req.query;

            page = parseInt(page) || 1;
            limit = parseInt(limit) || 10;
            sortBy = sortBy || "sequenceNumber";
            sortOrder = sortOrder || "ASC";
            search ? query = { ...query, name: { [Op.like]: `%${search}%` } } : ""

            const { rows: data, count } = await db.category.findAndCountAll({
                where: { ...query },
                limit,
                offset: (page - 1) * limit,
                order: [[sortBy, sortOrder]],
            });

            return apiResponse.OK({ res, message: messages.CATEGORY_FETCHED, data: { count, data } });
        } catch (error) {
            console.error("Category fetch error:", error);
            return apiResponse.CATCH_ERROR({ res, message: messages.INTERNAL_SERVER_ERROR, data: { context: error.message } });
        }
    },

    // The product↔category association is `allowNull: false`, which makes
    // Sequelize default the foreign key to ON DELETE CASCADE — confirmed in
    // the actual sync SQL ("FOREIGN KEY (categoryId) REFERENCES categories
    // (id) ON DELETE CASCADE"). Deleting a category silently destroys every
    // product under it, with no warning and no undo. Blocking it here when
    // products still exist turns that into a deliberate, informed choice
    // instead of an accident.
    delete: async (req, res) => {
        try {
            const category = await db.category.findOne({ where: { id: req.params.id }, raw: true, nest: true });
            if (!category) return apiResponse.NOT_FOUND({ res, message: messages.CATEGORY_NOT_FOUND });

            const productCount = await db.product.count({ where: { categoryId: req.params.id } });
            if (productCount > 0) {
                return apiResponse.BAD_REQUEST({
                    res,
                    message: `Cannot delete this category — it still has ${productCount} product(s). Move or delete those first.`,
                });
            }

            // Same reasoning as the product check above — subCategory.categoryId
            // is allowNull:false too, so deleting a category that still has
            // subcategories would silently cascade-delete them with no warning.
            const subCategoryCount = await db.subCategory.count({ where: { categoryId: req.params.id } });
            if (subCategoryCount > 0) {
                return apiResponse.BAD_REQUEST({
                    res,
                    message: `Cannot delete this category — it still has ${subCategoryCount} sub-category(ies). Move or delete those first.`,
                });
            }

            await db.category.destroy({ where: { id: req.params.id } });

            return apiResponse.OK({ res, message: messages.CATEGORY_DELETED });
        } catch (error) {
            console.error("Category delete error:", error);
            return apiResponse.CATCH_ERROR({ res, message: messages.INTERNAL_SERVER_ERROR, data: { context: error.message } });
        }
    },

    // Rewritten off raw SQL. The old version built an UPDATE ... CASE
    // statement by directly string-interpolating categoryId and
    // sequenceNumber into the query text — unparameterized. Joi's
    // .guid()/.number().integer() checks make it hard to exploit as-is, but
    // it's the wrong pattern regardless, and one loosened validator away from
    // being a real SQL injection point. Per-row parameterized updates inside
    // the same transaction get the same atomicity without raw SQL at all.
    bulkUpdateSequenceNumber: async (req, res) => {
        const transaction = await db.sequelize.transaction();
        try {
            const updates = req.body.sequenceUpdates;

            if (!Array.isArray(updates) || updates.length === 0) {
                await transaction.rollback();
                return apiResponse.BAD_REQUEST({ res, message: "Invalid or empty data array." });
            }

            await Promise.all(
                updates.map(({ categoryId, sequenceNumber }) =>
                    db.category.update({ sequenceNumber }, { where: { id: categoryId }, transaction })
                )
            );

            await transaction.commit();
            return apiResponse.OK({ res, message: "Sequence numbers updated successfully." });
        } catch (error) {
            await transaction.rollback();
            console.error("Bulk sequence update error:", error);
            return apiResponse.CATCH_ERROR({ res, message: "Bulk update failed.", data: { context: error.message } });
        }
    },
};
