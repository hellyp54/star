// src\components\pages\AdminPanel\AdminDashboard\index.jsx
import React, { useState, useEffect, useMemo } from "react";
import { useOutletContext } from "react-router-dom";
import { motion } from "motion/react";
import { toast } from "react-toastify";
import {
    FaDollarSign,
    FaShoppingBag,
    FaFileInvoiceDollar,
    FaUsers,
    FaArrowUp,
    FaEye,
    FaPalette,
    FaCheckCircle,
    FaClock,
    FaTruck
} from "react-icons/fa";
import CustomButton from "../../../CustomCompos/CustomButton";
import CustomDropdown from "../../../CustomCompos/CustomDropdown";
import CustomModal from "../../../CustomCompos/CustomModal";
import "./adminDashboard.scss";

const EASE = [0.16, 1, 0.3, 1];

const PERIOD_OPTIONS = [
    { label: "Last 7 Days", value: "7d" },
    { label: "Last 30 Days", value: "30d" },
    { label: "This Year (2026)", value: "1y" }
];

const ORDER_STATUS_TABS = ["All", "Processing", "Proof Pending", "Shipped", "Delivered"];

const formatCurrency = (val) =>
    Number(val || 0).toLocaleString("en-AU", {
        style: "currency",
        currency: "AUD",
        minimumFractionDigits: 2
    });

export default function AdminDashboard() {
    const outletCtx = useOutletContext() || {};
    const { adminUser = {}, globalSearch = "" } = outletCtx;

    const [period, setPeriod] = useState("30d");
    const [statusFilter, setStatusFilter] = useState("All");
    const [selectedOrder, setSelectedOrder] = useState(null);

    // API-ready dashboard states
    const [kpiStats, setKpiStats] = useState([]);
    const [revenueSeries, setRevenueSeries] = useState([]);
    const [recentOrders, setRecentOrders] = useState([]);
    const [topCategories, setTopCategories] = useState([]);

    useEffect(() => {
        // Replace with your GET /admin/dashboard?period=${period} API call
        const periodDataMap = {
            "7d": {
                kpis: [
                    {
                        id: "rev",
                        label: "Total Revenue",
                        value: "$18,420",
                        change: "+12.4%",
                        icon: <FaDollarSign />,
                        tone: "navy"
                    },
                    {
                        id: "orders",
                        label: "Wholesale Orders",
                        value: "34",
                        change: "+8.2%",
                        icon: <FaShoppingBag />,
                        tone: "green"
                    },
                    {
                        id: "quotes",
                        label: "Pending Quotes",
                        value: "6",
                        change: "3 urgent",
                        icon: <FaFileInvoiceDollar />,
                        tone: "gold"
                    },
                    {
                        id: "customers",
                        label: "New Customers",
                        value: "19",
                        change: "+15.0%",
                        icon: <FaUsers />,
                        tone: "navy"
                    }
                ],
                bars: [
                    { label: "Mon", value: 2400 },
                    { label: "Tue", value: 3150 },
                    { label: "Wed", value: 2890 },
                    { label: "Thu", value: 3920 },
                    { label: "Fri", value: 4180 },
                    { label: "Sat", value: 1120 },
                    { label: "Sun", value: 760 }
                ]
            },
            "30d": {
                kpis: [
                    {
                        id: "rev",
                        label: "Total Revenue",
                        value: "$74,890",
                        change: "+18.6%",
                        icon: <FaDollarSign />,
                        tone: "navy"
                    },
                    {
                        id: "orders",
                        label: "Wholesale Orders",
                        value: "142",
                        change: "+11.4%",
                        icon: <FaShoppingBag />,
                        tone: "green"
                    },
                    {
                        id: "quotes",
                        label: "Pending Quotes",
                        value: "14",
                        change: "4 proofs due",
                        icon: <FaFileInvoiceDollar />,
                        tone: "gold"
                    },
                    {
                        id: "customers",
                        label: "Active Clients",
                        value: "86",
                        change: "+9.1%",
                        icon: <FaUsers />,
                        tone: "navy"
                    }
                ],
                bars: [
                    { label: "Wk 1", value: 16200 },
                    { label: "Wk 2", value: 19850 },
                    { label: "Wk 3", value: 17440 },
                    { label: "Wk 4", value: 21400 }
                ]
            },
            "1y": {
                kpis: [
                    {
                        id: "rev",
                        label: "Annual Revenue",
                        value: "$842,600",
                        change: "+24.2%",
                        icon: <FaDollarSign />,
                        tone: "navy"
                    },
                    {
                        id: "orders",
                        label: "Total Orders",
                        value: "1,684",
                        change: "+19.8%",
                        icon: <FaShoppingBag />,
                        tone: "green"
                    },
                    {
                        id: "quotes",
                        label: "Quotes Converted",
                        value: "68%",
                        change: "+5.4%",
                        icon: <FaFileInvoiceDollar />,
                        tone: "gold"
                    },
                    {
                        id: "customers",
                        label: "Corporate Accounts",
                        value: "612",
                        change: "+22.0%",
                        icon: <FaUsers />,
                        tone: "navy"
                    }
                ],
                bars: [
                    { label: "Jan", value: 52000 },
                    { label: "Mar", value: 64000 },
                    { label: "May", value: 71000 },
                    { label: "Jul", value: 68000 },
                    { label: "Sep", value: 82000 },
                    { label: "Nov", value: 94000 }
                ]
            }
        };

        const currentSet = periodDataMap[period] || periodDataMap["30d"];
        setKpiStats(currentSet.kpis);
        setRevenueSeries(currentSet.bars);

        setRecentOrders([
            {
                id: "SP-2026-8415",
                customer: "Acme Corporate Events",
                city: "Brisbane, QLD",
                itemsSummary: "150 × Academy Womens Short Sleeve Polo",
                sku: "P510LS",
                branding: "Embroidery (Left Chest)",
                date: "08 Dec 2026",
                status: "Proof Pending",
                total: 3922.0
            },
            {
                id: "SP-2026-8412",
                customer: "Harbour Health Group",
                city: "Sydney, NSW",
                itemsSummary: "30 × Basis Womens Hoodie",
                sku: "X1003W",
                branding: "No Decoration",
                date: "07 Dec 2026",
                status: "Processing",
                total: 1027.3
            },
            {
                id: "SP-2026-8409",
                customer: "Apex Constructions",
                city: "Melbourne, VIC",
                itemsSummary: "200 × Summit Vacuum Bottle 750ml",
                sku: "DR501SM",
                branding: "Laser Engraved",
                date: "05 Dec 2026",
                status: "Shipped",
                total: 2865.0
            },
            {
                id: "SP-2026-8402",
                customer: "Griffith University Clubs",
                city: "Gold Coast, QLD",
                itemsSummary: "100 × Aeronaut Backpack 25",
                sku: "BG401AE",
                branding: "Screen Print (Front)",
                date: "02 Dec 2026",
                status: "Delivered",
                total: 4475.0
            }
        ]);

        setTopCategories([
            { name: "Clothing & Polos", percent: 38, orders: 540, revenue: "$28,450" },
            { name: "Promotional Bags", percent: 29, orders: 412, revenue: "$21,710" },
            { name: "Drinkware & Bottles", percent: 19, orders: 270, revenue: "$14,230" },
            { name: "Headwear & Events", percent: 14, orders: 198, revenue: "$10,500" }
        ]);
    }, [period]);

    const maxBarVal = useMemo(
        () => Math.max(...revenueSeries.map((b) => b.value), 1),
        [revenueSeries]
    );

    const filteredOrders = useMemo(() => {
        const q = globalSearch.trim().toLowerCase();
        return recentOrders.filter((ord) => {
            const matchesStatus = statusFilter === "All" || ord.status === statusFilter;
            const matchesQuery =
                !q ||
                ord.id.toLowerCase().includes(q) ||
                ord.customer.toLowerCase().includes(q) ||
                ord.itemsSummary.toLowerCase().includes(q) ||
                ord.sku.toLowerCase().includes(q);
            return matchesStatus && matchesQuery;
        });
    }, [recentOrders, statusFilter, globalSearch]);

    const handleAdvanceStatus = (orderId, nextStatus) => {
        setRecentOrders((prev) =>
            prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
        );
        setSelectedOrder((prev) => (prev ? { ...prev, status: nextStatus } : null));
        toast.success(`Order #${orderId} updated to ${nextStatus}`);
    };

    return (
        <div className="admin_dashboard_wrapper">
            {/* Top Welcome & Period Selector */}
            <motion.div
                className="dash_welcome_bar"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: EASE }}
            >
                <div>
                    <h2>Welcome back, {adminUser?.name?.split(" ")[0] || "Admin"}</h2>
                    <p>
                        Here is what&apos;s happening across Star Promotional Products today.
                    </p>
                </div>

                <div className="dash_period_control">
                    <CustomDropdown
                        options={PERIOD_OPTIONS}
                        value={period}
                        fieldName="period"
                        placeholder="Select Period"
                        onSelect={(_, val) => setPeriod(val)}
                    />
                </div>
            </motion.div>

            {/* 4-Column KPI Stat Cards */}
            <div className="dash_kpi_grid">
                {kpiStats.map((stat, idx) => (
                    <motion.div
                        key={stat.id}
                        className={`kpi_card tone_${stat.tone}`}
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: idx * 0.05, ease: EASE }}
                    >
                        <div className="kpi_top">
                            <span className="kpi_ico">{stat.icon}</span>
                            <span className="kpi_trend">
                                <FaArrowUp /> {stat.change}
                            </span>
                        </div>
                        <span className="kpi_label">{stat.label}</span>
                        <strong className="kpi_value">{stat.value}</strong>
                    </motion.div>
                ))}
            </div>

            {/* Middle Grid: Revenue Bar Chart + Top Categories */}
            <div className="dash_analytics_grid">
                {/* Interactive Revenue Bar Chart */}
                <motion.div
                    className="dash_panel_card"
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: "some" }}
                    transition={{ duration: 0.45, ease: EASE }}
                >
                    <div className="panel_head">
                        <div>
                            <h3>Revenue Overview</h3>
                            <small>Wholesale sales performance (AUD)</small>
                        </div>
                    </div>

                    <div className="css_bar_chart">
                        {revenueSeries.map((bar) => {
                            const heightPct = Math.max(12, Math.round((bar.value / maxBarVal) * 100));
                            return (
                                <div key={bar.label} className="chart_col">
                                    <div className="bar_track">
                                        <motion.div
                                            className="bar_fill"
                                            initial={{ height: 0 }}
                                            animate={{ height: `${heightPct}%` }}
                                            transition={{ duration: 0.55, ease: EASE }}
                                            title={`${bar.label}: ${formatCurrency(bar.value)}`}
                                        >
                                            <span className="bar_tooltip">
                                                ${(bar.value / 1000).toFixed(1)}k
                                            </span>
                                        </motion.div>
                                    </div>
                                    <span className="bar_label">{bar.label}</span>
                                </div>
                            );
                        })}
                    </div>
                </motion.div>

                {/* Top Categories Breakdown */}
                <motion.div
                    className="dash_panel_card"
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: "some" }}
                    transition={{ duration: 0.45, delay: 0.08, ease: EASE }}
                >
                    <div className="panel_head">
                        <div>
                            <h3>Top Categories</h3>
                            <small>Share of wholesale orders</small>
                        </div>
                    </div>

                    <div className="category_bars_list">
                        {topCategories.map((cat) => (
                            <div key={cat.name} className="cat_progress_item">
                                <div className="cat_meta_row">
                                    <strong>{cat.name}</strong>
                                    <span>
                                        {cat.revenue} ({cat.percent}%)
                                    </span>
                                </div>
                                <div className="progress_rail">
                                    <motion.div
                                        className="progress_bar"
                                        initial={{ width: 0 }}
                                        whileInView={{ width: `${cat.percent}%` }}
                                        viewport={{ once: false, amount: "some" }}
                                        transition={{ duration: 0.6, ease: EASE }}
                                    />
                                </div>
                                <small>{cat.orders} orders fulfilled</small>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* Bottom Section: Recent Wholesale Orders */}
            <motion.div
                className="dash_panel_card"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: "some" }}
                transition={{ duration: 0.45, ease: EASE }}
            >
                <div className="panel_head with_filters">
                    <div>
                        <h3>Recent Wholesale Orders</h3>
                        <small>Click any order to review artwork &amp; update dispatch status</small>
                    </div>

                    <div className="status_filter_pills">
                        {ORDER_STATUS_TABS.map((tab) => (
                            <button
                                key={tab}
                                type="button"
                                className={`status_tab_btn ${statusFilter === tab ? "active" : ""}`}
                                onClick={() => setStatusFilter(tab)}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="orders_table_scroll">
                    <table className="admin_orders_table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Customer</th>
                                <th>Product &amp; Branding</th>
                                <th>Date</th>
                                <th>Status</th>
                                <th className="align_right">Total</th>
                                <th className="align_right">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredOrders.length > 0 ? (
                                filteredOrders.map((order) => (
                                    <tr key={order.id}>
                                        <td>
                                            <strong className="order_id_txt">#{order.id}</strong>
                                        </td>
                                        <td>
                                            <div className="cust_cell">
                                                <strong>{order.customer}</strong>
                                                <span>{order.city}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="prod_cell">
                                                <strong>{order.itemsSummary}</strong>
                                                <span>
                                                    SKU: {order.sku} &bull; {order.branding}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="nowrap_cell">{order.date}</td>
                                        <td>
                                            <span
                                                className={`order_status_pill status_${order.status
                                                    .toLowerCase()
                                                    .replace(/\s+/g, "_")}`}
                                            >
                                                {order.status}
                                            </span>
                                        </td>
                                        <td className="align_right nowrap_cell">
                                            <strong>{formatCurrency(order.total)}</strong>
                                        </td>
                                        <td className="align_right">
                                            <button
                                                type="button"
                                                className="table_view_btn"
                                                onClick={() => setSelectedOrder(order)}
                                            >
                                                <FaEye /> View
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={7} className="empty_row_cell">
                                        No matching orders found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </motion.div>

            {/* Quick Order Review & Status Update Modal */}
            <CustomModal
                isOpen={Boolean(selectedOrder)}
                onClose={() => setSelectedOrder(null)}
                title={selectedOrder ? `Manage Order #${selectedOrder.id}` : "Order Details"}
                headerSizeClassName="medium"
                bodyContent={
                    selectedOrder && (
                        <div className="admin_order_modal_body">
                            <div className="order_modal_grid">
                                <div>
                                    <span>Customer</span>
                                    <strong>{selectedOrder.customer}</strong>
                                </div>
                                <div>
                                    <span>Delivery Hub</span>
                                    <strong>{selectedOrder.city}</strong>
                                </div>
                                <div>
                                    <span>Order Date</span>
                                    <strong>{selectedOrder.date}</strong>
                                </div>
                                <div>
                                    <span>Current Status</span>
                                    <strong>{selectedOrder.status}</strong>
                                </div>
                                <div className="full_span">
                                    <span>Line Item &amp; Decoration</span>
                                    <strong>
                                        {selectedOrder.itemsSummary} (SKU: {selectedOrder.sku}) —{" "}
                                        {selectedOrder.branding}
                                    </strong>
                                </div>
                                <div className="full_span total_row">
                                    <span>Total Order Value</span>
                                    <strong>{formatCurrency(selectedOrder.total)}</strong>
                                </div>
                            </div>

                            <div className="quick_status_actions">
                                <span className="quick_lbl">Update Order Stage:</span>
                                <div className="stage_btns">
                                    <button
                                        type="button"
                                        className={selectedOrder.status === "Proof Pending" ? "active" : ""}
                                        onClick={() =>
                                            handleAdvanceStatus(selectedOrder.id, "Proof Pending")
                                        }
                                    >
                                        <FaPalette /> Proof Pending
                                    </button>
                                    <button
                                        type="button"
                                        className={selectedOrder.status === "Processing" ? "active" : ""}
                                        onClick={() =>
                                            handleAdvanceStatus(selectedOrder.id, "Processing")
                                        }
                                    >
                                        <FaClock /> Processing
                                    </button>
                                    <button
                                        type="button"
                                        className={selectedOrder.status === "Shipped" ? "active" : ""}
                                        onClick={() =>
                                            handleAdvanceStatus(selectedOrder.id, "Shipped")
                                        }
                                    >
                                        <FaTruck /> Shipped
                                    </button>
                                    <button
                                        type="button"
                                        className={selectedOrder.status === "Delivered" ? "active" : ""}
                                        onClick={() =>
                                            handleAdvanceStatus(selectedOrder.id, "Delivered")
                                        }
                                    >
                                        <FaCheckCircle /> Delivered
                                    </button>
                                </div>
                            </div>
                        </div>
                    )
                }
                footerButtons={
                    <CustomButton
                        btnTitle="Close"
                        btnStyle="btn_navy_filled"
                        btnSize="size_sm"
                        btnClick={() => setSelectedOrder(null)}
                    />
                }
            />
        </div>
    );
};