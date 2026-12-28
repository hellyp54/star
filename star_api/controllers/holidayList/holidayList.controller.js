const { db } = require("../../models");
const apiResponse = require("../../utils/api.response");
const messages = require("../../json/message.json");

module.exports = {

    // CREATE HOLIDAY
    createHoliday: async (req, res) => {
        try {

            const {
                holidayName,
                holidayDate,
                holidayType,
                image,
                description
            } = req.body;

            const holiday = await db.holidayList.create({
                holidayName,
                holidayDate,
                holidayType,
                image,
                description
            });

            return apiResponse.OK({
                res,
                message: messages.HOLIDAY_ADDED,
                data: holiday
            });

        } catch (error) {

            console.log("Create Holiday Error:", error);

            return apiResponse.INTERNAL_SERVER_ERROR({
                res,
                message: messages.INTERNAL_SERVER_ERROR,
                data: { context: error.message }
            });
        }
    },

    // GET ALL HOLIDAYS
    getAllHolidays: async (req, res) => {
        try {

            const data = await db.holidayList.findAll({
                order: [["holidayDate", "ASC"]]
            });

            return apiResponse.OK({
                res,
                message: messages.HOLIDAY_FETCHED,
                data: {
                    count: data.length,
                    data
                }
            });

        } catch (error) {

            console.log("Get Holidays Error:", error);

            return apiResponse.INTERNAL_SERVER_ERROR({
                res,
                message: messages.INTERNAL_SERVER_ERROR,
                data: { context: error.message }
            });
        }
    },

    // GET HOLIDAY BY ID
    getHolidayById: async (req, res) => {
        try {

            const { id } = req.params;

            const holiday = await db.holidayList.findByPk(id);

            if (!holiday) {
                return apiResponse.NOT_FOUND({
                    res,
                    message: messages.HOLIDAY_NOT_FOUND
                });
            }

            return apiResponse.OK({
                res,
                message: messages.HOLIDAY_FETCHED,
                data: holiday
            });

        } catch (error) {

            console.log("Get Holiday By ID Error:", error);

            return apiResponse.INTERNAL_SERVER_ERROR({
                res,
                message: messages.INTERNAL_SERVER_ERROR,
                data: { context: error.message }
            });
        }
    },


    // UPDATE HOLIDAY
    updateHoliday: async (req, res) => {
        try {

            const { id } = req.params;

            const holiday = await db.holidayList.findByPk(id);

            if (!holiday) {
                return apiResponse.NOT_FOUND({
                    res,
                    message: messages.HOLIDAY_NOT_FOUND
                });
            }

            const {
                holidayName,
                holidayDate,
                holidayType,
                image,
                description
            } = req.body;

            await holiday.update({
                ...(holidayName !== undefined && { holidayName }),
                ...(holidayDate !== undefined && { holidayDate }),
                ...(holidayType !== undefined && { holidayType }),
                ...(image !== undefined && { image }),
                ...(description !== undefined && { description })
            });

            return apiResponse.OK({
                res,
                message: messages.HOLIDAY_UPDATED,
                data: holiday
            });

        } catch (error) {

            console.log("Update Holiday Error:", error);

            return apiResponse.INTERNAL_SERVER_ERROR({
                res,
                message: messages.INTERNAL_SERVER_ERROR,
                data: { context: error.message }
            });
        }
    },


    // DELETE HOLIDAY
    deleteHoliday: async (req, res) => {
        try {

            const { id } = req.params;

            const holiday = await db.holidayList.findByPk(id);

            if (!holiday) {
                return apiResponse.NOT_FOUND({
                    res,
                    message: messages.HOLIDAY_NOT_FOUND
                });
            }

            await holiday.destroy();

            return apiResponse.OK({
                res,
                message: messages.HOLIDAY_DELETED,
                data: {}
            });

        } catch (error) {

            console.log("Delete Holiday Error:", error);

            return apiResponse.INTERNAL_SERVER_ERROR({
                res,
                message: messages.INTERNAL_SERVER_ERROR,
                data: { context: error.message }
            });
        }
        }

};