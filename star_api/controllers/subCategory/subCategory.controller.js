const messages = require("../../json/message.json");
const apiResponse = require("../../utils/api.response");
const { db } = require("../../models");
const { USER_TYPE: { ADMIN } } = require("../../json/enums.json");
const { Op, Sequelize } = require('sequelize');


module.exports = exports = {

    create: async (req, res) => {
        try {
            const categoryExists = await db.category.findOne({ where: { id: req.body.categoryId }, raw: true, nest: true });
            if (!categoryExists) return apiResponse.NOT_FOUND({ res, message: messages.CATEGORY_NOT_FOUND });

            //Get current max sequence number
            const maxRecord = await db.subCategory.findOne({
                where: { categoryId: req.body.categoryId },
                order: [['sequenceNumber', 'DESC']],
                attributes: ['sequenceNumber'],
            });
            const nextSeq = maxRecord?.sequenceNumber ? maxRecord.sequenceNumber + 1 : 1;

            const subCategoryData = {
                ...req.body,
                sequenceNumber: nextSeq,
            };

            // Was missing await — the response returned an unresolved Promise as
            // "data" instead of the created row, and any creation error would
            // have been an unhandled rejection instead of surfacing to the caller.
            const subCategory = await db.subCategory.create(subCategoryData);
            return apiResponse.OK({ res, message: messages.SUB_CATEGORY_ADDED, data: subCategory });
        } catch (error) {
            console.error("SubCategory create error:", error);
            return apiResponse.CATCH_ERROR({ res, message: messages.INTERNAL_SERVER_ERROR, data: { context: error.message } });
        }
    },

    update: async (req, res) => {
        try {
            const subCategory = await db.subCategory.findOne({ where: { id: req.params.id } });
            if (!subCategory) return apiResponse.NOT_FOUND({ res, message: messages.SUB_CATEGORY_NOT_FOUND });

            await subCategory.update(req.body);
            return apiResponse.OK({ res, message: messages.SUB_CATEGORY_UPDATE, data: subCategory });
        } catch (error) {
            console.error("SubCategory update error:", error);
            return apiResponse.CATCH_ERROR({ res, message: messages.INTERNAL_SERVER_ERROR, data: { context: error.message } });
        }
    },


    getSubCategory: async (req, res) => {
        try {
            let { page, limit, sortBy, sortOrder, search, ...query } = req.query;

            page = parseInt(page) || 1;
            limit = parseInt(limit) || 10;
            sortBy = sortBy || "sequenceNumber";
            sortOrder = sortOrder || "ASC";
            search ? query = { ...query, name: { [Op.like]: `%${search}%` } } : ""

            const { rows: data, count } = await db.subCategory.findAndCountAll({
                where: { ...query },
                limit,
                offset: (page - 1) * limit,
                order: [[sortBy, sortOrder]],
            });

            return apiResponse.OK({ res, message: messages.SUB_CATEGORY_FETCHED, data: { count, data } });
        } catch (error) {
            console.error("SubCategory fetch error:", error);
            return apiResponse.CATCH_ERROR({ res, message: messages.INTERNAL_SERVER_ERROR, data: { context: error.message } });
        }
    },

    delete: async (req, res) => {
        try {
            const subCategory = await db.subCategory.findOne({ where: { id: req.params.id }, raw: true, nest: true });
            if (!subCategory) return apiResponse.NOT_FOUND({ res, message: messages.SUB_CATEGORY_NOT_FOUND });
            await db.subCategory.destroy({ where: { id: req.params.id } });

            return apiResponse.OK({ res, message: messages.SUB_CATEGORY_DELETED });
        } catch (error) {
            console.error("SubCategory delete error:", error);
            return apiResponse.CATCH_ERROR({ res, message: messages.INTERNAL_SERVER_ERROR, data: { context: error.message } });
        }
    },

    // Same raw-SQL-injection-shaped pattern as category.controller.js — see
    // that file's comment. Fixed the same way: parameterized per-row updates
    // inside the transaction instead of a hand-built UPDATE ... CASE string.
    bulkUpdateSequenceNumber: async (req, res) => {
        const transaction = await db.sequelize.transaction();
        try {
            const updates = req.body.sequenceUpdates;

            if (!Array.isArray(updates) || updates.length === 0) {
                await transaction.rollback();
                return apiResponse.BAD_REQUEST({ res, message: "Invalid or empty data array." });
            }

            await Promise.all(
                updates.map(({ subCategoryId, sequenceNumber }) =>
                    db.subCategory.update({ sequenceNumber }, { where: { id: subCategoryId }, transaction })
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
