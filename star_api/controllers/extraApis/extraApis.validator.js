const Joi = require("joi");
const validator = require("../../middleware/validator");

module.exports = {

    createYtLink: validator({
        body: Joi.object({
            name : Joi.string().required(),
            url : Joi.string().required(),
        }),
    }),

    // "base_url": "",
    // "app_version": "0.0.1",
    // "in_review_version": "0.0.1",
    // "share_app_url": "",
    // "privacy_policy_url": "",
    // "rating_url": "",
    // "update_url": "",
    // "update_title": "",
    // "update_description": "",
    // "force_update": "0",
    // "skip_update": "0",
    // "maintenance_mode": "0",
    // "maintenance_title": "",
    // "maintenance_description": "",
    // "maintenance_url": "",
  

    createPublicApi: validator({
        body: Joi.object({
            base_url : Joi.string(),
            app_version : Joi.string(),
            in_review_version : Joi.string(),
            share_app_url : Joi.string(),
            privacy_policy_url : Joi.string(),
            rating_url : Joi.string(),
            update_url : Joi.string(),
            update_title : Joi.string(),
            update_description : Joi.string(),
            force_update : Joi.string(),
            skip_update : Joi.string(),
            maintenance_mode : Joi.string(),
            maintenance_title : Joi.string(),
            maintenance_description : Joi.string(),
            maintenance_url : Joi.string(),
        }),
    }),

    createNewsEvent: validator({
        body: Joi.object({
            className : Joi.string(),
            date : Joi.date(),
            image : Joi.string(),
            title : Joi.string(),
            description : Joi.string(),
            author : Joi.object(),
        }),
    }),

    createContactUsDetail: validator({
        body: Joi.object({
            mainTitle : Joi.string(),
            branch: Joi.string(),
            name : Joi.string(),
            address : Joi.string(),
            email : Joi.array().items(Joi.string()),
            mobile : Joi.array().items(Joi.string()),
            website : Joi.string(),
        }),
    }),
    createContactForm: validator({
        body: Joi.object({
            name : Joi.string(),
            address: Joi.string(),
            email : Joi.string(),
            mobile : Joi.string(),
            message : Joi.string(),
        }),
    }),


    fetchYtLinks: validator({
        query: Joi.object({
            page: Joi.number(),
            limit: Joi.number(),
            sortBy: Joi.string(),
            sortOrder: Joi.string(),
            search: Joi.string(),
        }),
    }),
    fetchPublicApi: validator({
        query: Joi.object({
            page: Joi.number(),
            limit: Joi.number(),
            sortBy: Joi.string(),
            sortOrder: Joi.string(),
            search: Joi.string(),
        }),
    }),

    fetchNewsEvents: validator({
        query: Joi.object({
            page: Joi.number(),
            limit: Joi.number(),
            sortBy: Joi.string(),
            sortOrder: Joi.string(),
            search: Joi.string(),
        }),
    }),

    fetchContactUsDetails: validator({
        query: Joi.object({
            page: Joi.number(),
            limit: Joi.number(),
            sortBy: Joi.string(),
            sortOrder: Joi.string(),
            search: Joi.string(),
        }),
    }),
    fetchContactForm: validator({
        query: Joi.object({
            page: Joi.number(),
            limit: Joi.number(),
            sortBy: Joi.string(),
            sortOrder: Joi.string(),
            search: Joi.string(),
        }),
    }),
    getAdminDashboardCounts: validator({
        query: Joi.object({
            startDate: Joi.date(),
            endDate: Joi.date(),
        }),
    }),

    updateYtLink: validator({
        params: Joi.object({
            id: Joi.string().required(),
        }),
        body: Joi.object({
            name : Joi.string(),
            url : Joi.string(),
        }),
    }),

    updatePublicApi: validator({
        params: Joi.object({
            id: Joi.string().required(),
        }),
        body: Joi.object({
            base_url : Joi.string(),
            app_version : Joi.string(),
            in_review_version : Joi.string(),
            share_app_url : Joi.string(),
            privacy_policy_url : Joi.string(),
            rating_url : Joi.string(),
            update_url : Joi.string(),
            update_title : Joi.string(),
            update_description : Joi.string(),
            force_update : Joi.string(),
            skip_update : Joi.string(),
            maintenance_mode : Joi.string(),
            maintenance_title : Joi.string(),
            maintenance_description : Joi.string(),
            maintenance_url : Joi.string(),
        }),
    }),

    updateNewsEvent: validator({
        params: Joi.object({
            id: Joi.string().required(),
        }),
        body: Joi.object({
            className : Joi.string(),
            date : Joi.date(),
            image : Joi.string(),
            title : Joi.string(),
            description : Joi.string(),
            author : Joi.object(),
        }),
    }),

    updateContactUsDetail: validator({
        params: Joi.object({
            id: Joi.string().required(),
        }),
        body: Joi.object({
            mainTitle : Joi.string(),
            branch: Joi.string(),
            name : Joi.string(),
            address : Joi.string(),
            email : Joi.array().items(Joi.string()),
            mobile : Joi.array().items(Joi.string()),
            website : Joi.string(),
        }),
    }),

    toggleActiveYtLink: validator({
        params: Joi.object({
            id: Joi.string().required(),
        }),
    }),

    toggleActiveNewsEvent: validator({
        params: Joi.object({
            id: Joi.string().required(),
        }),
    }),

    toggleActiveContactUsDetail: validator({
        params: Joi.object({
            id: Joi.string().required(),
        }),
    }),
};
