const apiResponse = require("../../utils/api.response");
const { db } = require("../../models");
const { Op, Sequelize } = require("sequelize");

const getRangeBounds = (range) => {
    const now = new Date();

    if (range === "year") {
        return { start: new Date(now.getFullYear(), 0, 1), end: now, groupBy: "month" };
    }

    if (range === "month") {
        return { start: new Date(now.getFullYear(), now.getMonth(), 1), end: now, groupBy: "day" };
    }

    const start = new Date(now);
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);
    return { start, end: now, groupBy: "day" };
};

const periodKey = (column, groupBy) =>
    groupBy === "month"
        ? Sequelize.fn("DATE_FORMAT", Sequelize.col(column), "%Y-%m")
        : Sequelize.fn("DATE", Sequelize.col(column));

module.exports = exports = {

    getOrdersGraph: async (req, res) => {
        const { range = "week" } = req.query;
        const { start, end, groupBy } = getRangeBounds(range);

        const rows = await db.order.findAll({
            where: { orderDate: { [Op.between]: [start, end] } },
            attributes: [
                [periodKey("orderDate", groupBy), "period"],
                [Sequelize.fn("COUNT", Sequelize.col("id")), "orderCount"],
            ],
            group: ["period"],
            order: [[Sequelize.literal("period"), "ASC"]],
            raw: true,
        });

        return apiResponse.OK({ res, message: "Orders graph data fetched", data: rows });
    },

    getEarningsGraph: async (req, res) => {
        const { range = "week" } = req.query;
        const { start, end, groupBy } = getRangeBounds(range);

        const rows = await db.order.findAll({
            where: {
                orderDate: { [Op.between]: [start, end] },
                paymentStatus: "paid",
            },
            attributes: [
                [periodKey("orderDate", groupBy), "period"],
                [Sequelize.fn("SUM", Sequelize.col("totalAmount")), "earnings"],
            ],
            group: ["period"],
            order: [[Sequelize.literal("period"), "ASC"]],
            raw: true,
        });

        return apiResponse.OK({ res, message: "Earnings graph data fetched", data: rows });
    },

    getTopLovedProducts: async (req, res) => {
        const rows = await db.favourite.findAll({
            attributes: [
                "productId",
                [Sequelize.fn("COUNT", Sequelize.col("favourite.userId")), "loveCount"],
            ],
            group: ["productId", "product.id"],
            order: [[Sequelize.literal("loveCount"), "DESC"]],
            limit: 5,
            subQuery: false,
            include: [
                {
                    model: db.product,
                    as: "product",
                    attributes: ["id", "productName", "imageUrls", "salesPrice"],
                },
            ],
        });

        const data = rows.map((row) => ({
            product: row.product,
            loveCount: parseInt(row.get("loveCount"), 10),
        }));

        return apiResponse.OK({ res, message: "Top loved products fetched", data });
    },

};
