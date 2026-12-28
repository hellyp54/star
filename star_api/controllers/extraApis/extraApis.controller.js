const messages = require("../../json/message.json");
const apiResponse = require("../../utils/api.response");
const { db } = require("../../models");
const { USER_TYPE: { ADMIN } } = require("../../json/enums.json");
const { Op, Sequelize, where } = require('sequelize');

module.exports = exports = {

    createYtLink: async (req, res) => {
        const ytLink = await db.ytLink.create(req.body)
        return apiResponse.OK({ res, message: "Link Added", data: ytLink });
    },
    createPublicApi: async (req, res) => {
        // if find one then update else create
        const publicAPI = await db.publicAPI.findOne({ where: {}, raw: true, nest: true });
        if (publicAPI) {
            let data = await db.publicAPI.update(req.body, { where: { id: publicAPI.id } });
            return apiResponse.OK({ res, message: "API Updated" });
        }
        const publicApi = await db.publicAPI.create(req.body)
        return apiResponse.OK({ res, message: "API Added", data: publicApi });
    },

    createNewsEvent: async (req, res) => {
        const newsEvent = await db.newsEvent.create(req.body)
        return apiResponse.OK({ res, message: "Event Added", data: newsEvent });
    },
    createContactForm: async (req, res) => {
        const contactForm = await db.contactForm.create(req.body)
        return apiResponse.OK({ res, message: "Conact Details Added", data: contactForm });
    },

    createContactUsDetail: async (req, res) => {
        const contactUsDetail = await db.contactUsDetail.create(req.body)
        return apiResponse.OK({ res, message: "Details Added", data: contactUsDetail });
    },

    getYtLinks: async (req, res) => {
        let { page, limit, sortBy, sortOrder, search, ...query } = req.query;

        // page = parseInt(page) || 1;
        // limit = parseInt(limit) || 10;
        // sortBy = sortBy || "createdAt";
        // sortOrder = sortOrder || "DESC";
        // search ? query = { ...query, name: { [Op.like]: `%${search}%` } } : ""

        const data = await db.ytLink.findAll({
            where: { ...query },
            // limit,
            // offset: (page - 1) * limit,
            // order: [[sortBy, sortOrder]],
        });

        return apiResponse.OK({ res, message: "Links Fetched", data: { count: await db.ytLink.count({ where: { ...query } }), data } });
    },
    getPublicApi: async (req, res) => {
        let { page, limit, sortBy, sortOrder, search, ...query } = req.query;

        // page = parseInt(page) || 1;
        // limit = parseInt(limit) || 10;
        // sortBy = sortBy || "createdAt";
        // sortOrder = sortOrder || "DESC";
        // search ? query = { ...query, name: { [Op.like]: `%${search}%` } } : ""

        const data = await db.publicAPI.findOne({
            where: { ...query },
            // limit,
            // offset: (page - 1) * limit,
            // order: [[sortBy, sortOrder]],
        });

        return apiResponse.OK({ res, message: "Links Fetched", data: { count: await db.publicAPI.count({ where: { ...query } }), data } });
    },

    getNewsEvents: async (req, res) => {
        let { page, limit, sortBy, sortOrder, search, ...query } = req.query;

        // page = parseInt(page) || 1;
        // limit = parseInt(limit) || 10;
        // sortBy = sortBy || "createdAt";
        // sortOrder = sortOrder || "DESC";
        // search ? query = { ...query, name: { [Op.like]: `%${search}%` } } : ""

        const data = await db.newsEvent.findAll({
            where: { ...query },
            // limit,
            // offset: (page - 1) * limit,
            // order: [[sortBy, sortOrder]],
        });

        return apiResponse.OK({ res, message: "Events Fetched", data: { count: await db.newsEvent.count({ where: { ...query } }), data } });
    },
    getContactForm: async (req, res) => {
        let { page, limit, sortBy, sortOrder, search, ...query } = req.query;

        // page = parseInt(page) || 1;
        // limit = parseInt(limit) || 10;
        // sortBy = sortBy || "createdAt";
        // sortOrder = sortOrder || "DESC";
        // search ? query = { ...query, name: { [Op.like]: `%${search}%` } } : ""

        const data = await db.contactForm.findAll({
            where: { ...query },
            // limit,
            // offset: (page - 1) * limit,
            // order: [[sortBy, sortOrder]],
        });

        return apiResponse.OK({ res, message: "Details Fetched", data: { count: await db.contactForm.count({ where: { ...query } }), data } });
    },

    getContactUsDetails: async (req, res) => {
        let { page, limit, sortBy, sortOrder, search, ...query } = req.query;

        // page = parseInt(page) || 1;
        // limit = parseInt(limit) || 10;
        // sortBy = sortBy || "createdAt";
        // sortOrder = sortOrder || "DESC";
        // search ? query = { ...query, name: { [Op.like]: `%${search}%` } } : ""

        const data = await db.contactUsDetail.findAll({
            where: { ...query },
            // limit,
            // offset: (page - 1) * limit,
            // order: [[sortBy, sortOrder]],
        });

        return apiResponse.OK({ res, message: "Details Fetched", data: { count: await db.contactUsDetail.count({ where: { ...query } }), data } });
    },

    updateYtLink: async (req, res) => {
        const ytLink = await db.ytLink.findOne({ where: { id: req.params.id }, raw: true, nest: true });
        if (!ytLink) return apiResponse.NOT_FOUND({ res, message: "Link Not Found" });

        let data = await db.ytLink.update(req.body, { where: { id: req.params.id } });
        return apiResponse.OK({ res, message: "Link Updated" });
    },

    updateNewsEvent: async (req, res) => {
        const newsEvent = await db.newsEvent.findOne({ where: { id: req.params.id }, raw: true, nest: true });
        if (!newsEvent) return apiResponse.NOT_FOUND({ res, message: "Event Not Found" });

        let data = await db.newsEvent.update(req.body, { where: { id: req.params.id } });
        return apiResponse.OK({ res, message: "Event Updated" });
    },

    updateContactUsDetail: async (req, res) => {
        const contactUsDetail = await db.contactUsDetail.findOne({ where: { id: req.params.id }, raw: true, nest: true });
        if (!contactUsDetail) return apiResponse.NOT_FOUND({ res, message: "Details Not Found" });

        let data = await db.contactUsDetail.update(req.body, { where: { id: req.params.id } });
        return apiResponse.OK({ res, message: "Details Updated" });
    },

    deleteYtLink: async (req, res) => {
        const ytLink = await db.ytLink.findOne({ where: { id: req.params.id }, raw: true, nest: true });
        if (!ytLink) return apiResponse.NOT_FOUND({ res, message: "Link Not Found" });
        await db.ytLink.destroy({ where: { id: req.params.id }, raw: true, nest: true });

        return apiResponse.OK({ res, message: "Link Deleted" });
    },

    deleteNewsEvent: async (req, res) => {
        const newsEvent = await db.newsEvent.findOne({ where: { id: req.params.id }, raw: true, nest: true });
        if (!newsEvent) return apiResponse.NOT_FOUND({ res, message: "Event Not Found" });
        await db.newsEvent.destroy({ where: { id: req.params.id }, raw: true, nest: true });

        return apiResponse.OK({ res, message: "Event Deleted" });
    },

    deleteContactUsDetail: async (req, res) => {
        const contactUsDetail = await db.contactUsDetail.findOne({ where: { id: req.params.id }, raw: true, nest: true });
        if (!contactUsDetail) return apiResponse.NOT_FOUND({ res, message: "Details Not Found" });
        await db.contactUsDetail.destroy({ where: { id: req.params.id }, raw: true, nest: true });

        return apiResponse.OK({ res, message: "Details Deleted" });
    },

    getAdminDashboardCounts: async (req, res) => {
        try {
            const { startDate, endDate } = req.query;

            const dateFilter = startDate && endDate
                ? {
                    createdAt: {
                        [Op.between]: [
                            new Date(startDate),
                            new Date(endDate)
                        ]
                    }
                }
                : {};

            const data = {
                totalUsers: await db.user.count({
                    where: dateFilter
                }),

                totalRoles: await db.role.count({
                    where: dateFilter
                }),

                totalYtLinks: await db.ytLink.count({
                    where: dateFilter
                }),

                totalContactForms: await db.contactForm.count({
                    where: dateFilter
                }),
                totalContactUsDetail: await db.contactUsDetail.count({
                    where: dateFilter
                }),
                totalNewsEvents: await db.newsEvent.count({
                    where: dateFilter
                })
            };

            return apiResponse.OK({
                res,
                message: "Dashboard Counts Fetched",
                data
            });

        } catch (error) {
            console.log("Dashboard Error:", error);

            return apiResponse.CATCH_ERROR({
                res,
                message: "Internal server error.",
                data: {
                    context: error.message
                }
            });
        }
    },


};
