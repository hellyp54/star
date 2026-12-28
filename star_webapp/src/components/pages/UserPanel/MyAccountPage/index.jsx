// src\components\pages\UserPanel\MyAccountPage\index.jsx
import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "react-toastify";
import {
    FaChevronRight,
    FaUserCircle,
    FaBoxOpen,
    FaMapMarkerAlt,
    FaEdit,
    FaShoppingBag,
    FaSignOutAlt,
    FaPlus,
    FaTrashAlt,
    FaCheckCircle,
    FaExclamationCircle,
    FaEye,
    FaLock,
    FaRedoAlt
} from "react-icons/fa";
import CustomButton from "../../../CustomCompos/CustomButton";
import CustomDropdown from "../../../CustomCompos/CustomDropdown";
import CustomModal from "../../../CustomCompos/CustomModal";
import Loader from "../../../CustomCompos/Loader";
import "./myAccountPage.scss";

const EASE = [0.16, 1, 0.3, 1];
const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

const AU_STATE_OPTIONS = [
    { label: "New South Wales (NSW)", value: "NSW" },
    { label: "Victoria (VIC)", value: "VIC" },
    { label: "Queensland (QLD)", value: "QLD" },
    { label: "South Australia (SA)", value: "SA" },
    { label: "Western Australia (WA)", value: "WA" },
    { label: "Australian Capital Territory (ACT)", value: "ACT" },
    { label: "Tasmania (TAS)", value: "TAS" },
    { label: "Northern Territory (NT)", value: "NT" }
];

const ADDRESS_TYPE_OPTIONS = [
    { label: "Shipping Address", value: "Shipping" },
    { label: "Billing Address", value: "Billing" }
];

const ORDER_STATUS_FILTERS = ["All", "Processing", "Shipped", "Delivered"];

const formatCurrency = (val) =>
    Number(val || 0).toLocaleString("en-AU", {
        style: "currency",
        currency: "AUD",
        minimumFractionDigits: 2
    });

export default function MyAccountPage({ activeSection = "profile" }) {
    const navigate = useNavigate();

    // API-ready account states
    const [isLoading, setIsLoading] = useState(true);
    const [profileData, setProfileData] = useState(null);
    const [orders, setOrders] = useState([]);
    const [addresses, setAddresses] = useState([]);

    // UI states
    const [orderFilter, setOrderFilter] = useState("All");
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [editingAddress, setEditingAddress] = useState(null);
    const [deleteTargetAddress, setDeleteTargetAddress] = useState(null);

    // Profile Form
    const {
        register: registerProfile,
        handleSubmit: handleProfileSubmit,
        reset: resetProfileForm,
        formState: { errors: profileErrors }
    } = useForm({ mode: "onTouched" });

    // Password Form
    const {
        register: registerPwd,
        handleSubmit: handlePwdSubmit,
        watch: watchPwd,
        reset: resetPwdForm,
        formState: { errors: pwdErrors }
    } = useForm({ mode: "onTouched" });

    // Add / Update Address Form
    const {
        register: registerAddress,
        handleSubmit: handleAddressSubmit,
        control: addressControl,
        reset: resetAddressForm,
        formState: { errors: addressErrors }
    } = useForm({
        mode: "onTouched",
        defaultValues: {
            label: "Head Office",
            type: "Shipping",
            firstName: "",
            lastName: "",
            company: "",
            phone: "",
            street: "",
            suburb: "",
            state: "NSW",
            postcode: "",
            isDefault: false
        }
    });

    const newPwdValue = watchPwd("newPassword");

    useEffect(() => {
        let isMounted = true;

        const fetchAccountData = async () => {
            setIsLoading(true);
            try {
                /**
                 * REPLACE WITH YOUR GET API CALLS:
                 * const [profRes, ordRes, addrRes] = await Promise.all([
                 *   apiToken.get("/user/profile"),
                 *   apiToken.get("/user/orders"),
                 *   apiToken.get("/user/addresses")
                 * ]);
                 */
                let storedUser = null;
                try {
                    storedUser = JSON.parse(localStorage.getItem("tokenData"));
                } catch {
                    storedUser = null;
                }

                const initialProfile = {
                    firstName: storedUser?.firstName || "Sarah",
                    lastName: storedUser?.lastName || "Mitchell",
                    email: storedUser?.email || "sarah.mitchell@acmecorp.com.au",
                    phone: "0412 885 320",
                    companyName: "Acme Corporate Events Pty Ltd",
                    newsletter: true
                };

                const initialOrders = [
                    {
                        id: "SP-2026-8412",
                        date: "18 Nov 2026",
                        status: "Processing",
                        paymentStatus: "Paid",
                        shippingAddress: "Level 4, 120 Pitt St, Sydney NSW 2000",
                        shippingCost: 25.0,
                        total: 1027.3,
                        items: [
                            {
                                sku: "X1003W",
                                name: "Basis Womens Hoodie",
                                meta: "Colour: Ecru • Size: XS • Qty: 30",
                                unitPrice: 33.41,
                                quantity: 30
                            }
                        ]
                    },
                    {
                        id: "SP-2026-7950",
                        date: "02 Nov 2026",
                        status: "Shipped",
                        paymentStatus: "Paid",
                        shippingAddress: "Unit 8, 45 Industrial Ave, Melbourne VIC 3000",
                        shippingCost: 25.0,
                        total: 1411.0,
                        items: [
                            {
                                sku: "P510LS",
                                name: "Academy Womens Short Sleeve Polo",
                                meta: "Colour: Corporate Navy • Sizes: 10–16 • Qty: 50",
                                unitPrice: 27.72,
                                quantity: 50
                            }
                        ]
                    },
                    {
                        id: "SP-2026-7104",
                        date: "11 Oct 2026",
                        status: "Delivered",
                        paymentStatus: "Paid",
                        shippingAddress: "Level 4, 120 Pitt St, Sydney NSW 2000",
                        shippingCost: 25.0,
                        total: 1225.0,
                        items: [
                            {
                                sku: "BG401AE",
                                name: "Aeronaut Backpack 25",
                                meta: "Colour: Obsidian Black • Screen Print • Qty: 25",
                                unitPrice: 48.0,
                                quantity: 25
                            }
                        ]
                    }
                ];

                const initialAddresses = [
                    {
                        id: "addr-1",
                        label: "Sydney Head Office",
                        type: "Shipping",
                        firstName: "Sarah",
                        lastName: "Mitchell",
                        company: "Acme Corporate Events Pty Ltd",
                        phone: "0412 885 320",
                        street: "Level 4, 120 Pitt Street",
                        suburb: "Sydney",
                        state: "NSW",
                        postcode: "2000",
                        isDefault: true
                    },
                    {
                        id: "addr-2",
                        label: "Melbourne Warehouse",
                        type: "Billing",
                        firstName: "Sarah",
                        lastName: "Mitchell",
                        company: "Acme Corporate Events Pty Ltd",
                        phone: "03 9012 4410",
                        street: "Unit 8, 45 Industrial Avenue",
                        suburb: "Port Melbourne",
                        state: "VIC",
                        postcode: "3207",
                        isDefault: false
                    }
                ];

                if (isMounted) {
                    setProfileData(initialProfile);
                    resetProfileForm(initialProfile);
                    setOrders(initialOrders);
                    setAddresses(initialAddresses);
                }
            } finally {
                if (isMounted) setIsLoading(false);
            }
        };

        fetchAccountData();
        return () => {
            isMounted = false;
        };
    }, [resetProfileForm]);

    // Populate address form whenever editingAddress changes or entering update-address
    useEffect(() => {
        if (editingAddress) {
            resetAddressForm(editingAddress);
        } else {
            resetAddressForm({
                label: "",
                type: "Shipping",
                firstName: profileData?.firstName || "",
                lastName: profileData?.lastName || "",
                company: profileData?.companyName || "",
                phone: profileData?.phone || "",
                street: "",
                suburb: "",
                state: "NSW",
                postcode: "",
                isDefault: addresses.length === 0
            });
        }
    }, [editingAddress, activeSection, profileData, addresses.length, resetAddressForm]);

    const filteredOrders = useMemo(() => {
        if (orderFilter === "All") return orders;
        return orders.filter((ord) => ord.status === orderFilter);
    }, [orders, orderFilter]);

    const handleLogout = () => {
        localStorage.removeItem("tokenData");
        window.dispatchEvent(new Event("authChange"));
        toast.info("Logged out successfully.");
        navigate("/login");
    };

    const onSaveProfile = (data) => {
        // Replace with PUT /user/profile API call
        setProfileData(data);
        try {
            const existing = JSON.parse(localStorage.getItem("tokenData")) || {};
            localStorage.setItem(
                "tokenData",
                JSON.stringify({
                    ...existing,
                    firstName: data.firstName.trim(),
                    lastName: data.lastName.trim(),
                    email: data.email.trim()
                })
            );
            window.dispatchEvent(new Event("authChange"));
        } catch {
            // ignore storage errors
        }
        toast.success("Profile updated successfully.");
    };

    const onChangePassword = () => {
        // Replace with POST /user/change-password API call
        toast.success("Password updated successfully.");
        resetPwdForm();
    };

    const onSaveAddress = (formData) => {
        // Replace with POST /user/addresses or PUT /user/addresses/:id
        setAddresses((prev) => {
            let nextList = prev;
            if (formData.isDefault) {
                nextList = nextList.map((a) => ({ ...a, isDefault: false }));
            }

            if (editingAddress) {
                return nextList.map((a) =>
                    a.id === editingAddress.id ? { ...formData, id: editingAddress.id } : a
                );
            }
            return [...nextList, { ...formData, id: `addr-${Date.now()}` }];
        });

        toast.success(
            editingAddress ? "Address updated successfully." : "New address saved to your account."
        );
        setEditingAddress(null);
        navigate("/account/addresses");
    };

    const handleSetDefaultAddress = (addrId) => {
        setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === addrId })));
        toast.success("Default delivery address updated.");
    };

    const handleConfirmDeleteAddress = () => {
        if (!deleteTargetAddress) return;
        setAddresses((prev) => prev.filter((a) => a.id !== deleteTargetAddress.id));
        toast.info(`Deleted "${deleteTargetAddress.label}".`);
        setDeleteTargetAddress(null);
    };

    if (isLoading) {
        return <Loader text="Loading your account portal..." />;
    }

    const navItems = [
        { key: "profile", label: "Profile", path: "/account/profile", icon: <FaUserCircle /> },
        { key: "orders", label: "Order History", path: "/account/orders", icon: <FaBoxOpen /> },
        {
            key: "addresses",
            label: "Saved Addresses",
            path: "/account/addresses",
            icon: <FaMapMarkerAlt />
        },
        {
            key: "update-address",
            label: editingAddress ? "Edit Address" : "Update Address",
            path: "/account/update-address",
            icon: <FaEdit />
        }
    ];

    return (
        <div className="my_account_page">
            {/* Top Header Band */}
            <section className="account_header_band">
                <div className="sp_container">
                    <nav className="account_breadcrumb" aria-label="Breadcrumb">
                        <Link to="/">Home</Link>
                        <FaChevronRight />
                        <span className="current">My Account</span>
                    </nav>

                    <div className="account_title_row">
                        <div>
                            <span className="account_kicker">Customer Portal</span>
                            <h1>
                                Welcome, {profileData?.firstName} {profileData?.lastName}
                            </h1>
                        </div>
                        <div className="header_quick_actions">
                            <CustomButton
                                btnTitle="View Cart"
                                btnStyle="btn_white_outline"
                                btnSize="size_sm"
                                icon={<FaShoppingBag />}
                                btnClick={() => navigate("/cart")}
                            />
                            <CustomButton
                                btnTitle="Logout"
                                btnStyle="btn_danger_soft"
                                btnSize="size_sm"
                                icon={<FaSignOutAlt />}
                                btnClick={handleLogout}
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Main 2-Column Portal Layout */}
            <section className="account_portal_body">
                <div className="sp_container">
                    <div className="account_portal_grid">
                        {/* Left Sidebar Navigation */}
                        <aside className="account_sidebar">
                            <div className="sidebar_user_card">
                                <div className="avatar_initials">
                                    {(profileData?.firstName?.[0] || "S") +
                                        (profileData?.lastName?.[0] || "M")}
                                </div>
                                <div className="user_meta">
                                    <strong>
                                        {profileData?.firstName} {profileData?.lastName}
                                    </strong>
                                    <span>{profileData?.email}</span>
                                </div>
                            </div>

                            <nav className="sidebar_nav_list" aria-label="Account sections">
                                {navItems.map((item) => (
                                    <button
                                        key={item.key}
                                        type="button"
                                        className={`sidebar_nav_btn ${activeSection === item.key ? "active" : ""
                                            }`}
                                        onClick={() => {
                                            if (item.key === "update-address" && !editingAddress) {
                                                setEditingAddress(null);
                                            }
                                            navigate(item.path);
                                        }}
                                    >
                                        {item.icon}
                                        <span>{item.label}</span>
                                    </button>
                                ))}

                                <Link to="/cart" className="sidebar_nav_btn">
                                    <FaShoppingBag />
                                    <span>Shopping Cart</span>
                                </Link>
                            </nav>
                        </aside>

                        {/* Right Active Section Panel */}
                        <div className="account_content_area">
                            <AnimatePresence mode="wait">
                                {/* ============== 1. PROFILE SECTION ============== */}
                                {activeSection === "profile" && (
                                    <motion.div
                                        key="profile"
                                        className="account_section_stack"
                                        initial={{ opacity: 0, y: 16 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.3, ease: EASE }}
                                    >
                                        <div className="portal_card">
                                            <div className="portal_card_head">
                                                <div>
                                                    <h2>Personal &amp; Company Details</h2>
                                                    <p>Keep your contact and billing profile up to date.</p>
                                                </div>
                                            </div>

                                            <form
                                                className="portal_form"
                                                onSubmit={handleProfileSubmit(onSaveProfile)}
                                                noValidate
                                            >
                                                <div className="form_two_col">
                                                    <div
                                                        className={`form_field ${profileErrors.firstName ? "has_error" : ""
                                                            }`}
                                                    >
                                                        <label>
                                                            First Name <span className="req">*</span>
                                                        </label>
                                                        <input
                                                            type="text"
                                                            {...registerProfile("firstName", {
                                                                required: "First name is required."
                                                            })}
                                                        />
                                                        {profileErrors.firstName && (
                                                            <span className="err_msg">
                                                                <FaExclamationCircle />{" "}
                                                                {profileErrors.firstName.message}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div
                                                        className={`form_field ${profileErrors.lastName ? "has_error" : ""
                                                            }`}
                                                    >
                                                        <label>
                                                            Last Name <span className="req">*</span>
                                                        </label>
                                                        <input
                                                            type="text"
                                                            {...registerProfile("lastName", {
                                                                required: "Last name is required."
                                                            })}
                                                        />
                                                        {profileErrors.lastName && (
                                                            <span className="err_msg">
                                                                <FaExclamationCircle />{" "}
                                                                {profileErrors.lastName.message}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="form_two_col">
                                                    <div
                                                        className={`form_field ${profileErrors.email ? "has_error" : ""
                                                            }`}
                                                    >
                                                        <label>
                                                            Email Address <span className="req">*</span>
                                                        </label>
                                                        <input
                                                            type="email"
                                                            {...registerProfile("email", {
                                                                required: "Email is required.",
                                                                pattern: {
                                                                    value: EMAIL_PATTERN,
                                                                    message: "Enter a valid email."
                                                                }
                                                            })}
                                                        />
                                                        {profileErrors.email && (
                                                            <span className="err_msg">
                                                                <FaExclamationCircle />{" "}
                                                                {profileErrors.email.message}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="form_field">
                                                        <label>Phone Number</label>
                                                        <input
                                                            type="tel"
                                                            {...registerProfile("phone")}
                                                        />
                                                    </div>
                                                </div>

                                                <div className="form_field">
                                                    <label>Company Name</label>
                                                    <input
                                                        type="text"
                                                        {...registerProfile("companyName")}
                                                    />
                                                </div>

                                                <label className="inline_checkbox">
                                                    <input
                                                        type="checkbox"
                                                        {...registerProfile("newsletter")}
                                                    />
                                                    <span>
                                                        Receive newsletter discounts &amp; wholesale updates
                                                    </span>
                                                </label>

                                                <div className="form_footer_row">
                                                    <CustomButton
                                                        btnType="submit"
                                                        btnTitle="Save Profile Changes"
                                                        btnStyle="btn_navy_filled"
                                                        btnSize="size_sm"
                                                        className="btn_mobile_full"
                                                    />
                                                </div>
                                            </form>
                                        </div>

                                        {/* Change Password Card */}
                                        <div className="portal_card">
                                            <div className="portal_card_head">
                                                <div>
                                                    <h2>Change Password</h2>
                                                    <p>Update your password regularly for account security.</p>
                                                </div>
                                            </div>

                                            <form
                                                className="portal_form"
                                                onSubmit={handlePwdSubmit(onChangePassword)}
                                                noValidate
                                            >
                                                <div
                                                    className={`form_field ${pwdErrors.currentPassword ? "has_error" : ""
                                                        }`}
                                                >
                                                    <label>
                                                        Current Password <span className="req">*</span>
                                                    </label>
                                                    <input
                                                        type="password"
                                                        placeholder="Enter current password"
                                                        {...registerPwd("currentPassword", {
                                                            required: "Current password is required."
                                                        })}
                                                    />
                                                    {pwdErrors.currentPassword && (
                                                        <span className="err_msg">
                                                            <FaExclamationCircle />{" "}
                                                            {pwdErrors.currentPassword.message}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="form_two_col">
                                                    <div
                                                        className={`form_field ${pwdErrors.newPassword ? "has_error" : ""
                                                            }`}
                                                    >
                                                        <label>
                                                            New Password <span className="req">*</span>
                                                        </label>
                                                        <input
                                                            type="password"
                                                            placeholder="Min. 6 characters"
                                                            {...registerPwd("newPassword", {
                                                                required: "New password is required.",
                                                                minLength: {
                                                                    value: 6,
                                                                    message:
                                                                        "Minimum 6 characters required."
                                                                }
                                                            })}
                                                        />
                                                        {pwdErrors.newPassword && (
                                                            <span className="err_msg">
                                                                <FaExclamationCircle />{" "}
                                                                {pwdErrors.newPassword.message}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div
                                                        className={`form_field ${pwdErrors.confirmNewPassword ? "has_error" : ""
                                                            }`}
                                                    >
                                                        <label>
                                                            Confirm New Password{" "}
                                                            <span className="req">*</span>
                                                        </label>
                                                        <input
                                                            type="password"
                                                            placeholder="Re-enter new password"
                                                            {...registerPwd("confirmNewPassword", {
                                                                required: "Please confirm new password.",
                                                                validate: (val) =>
                                                                    val === newPwdValue ||
                                                                    "Passwords do not match."
                                                            })}
                                                        />
                                                        {pwdErrors.confirmNewPassword && (
                                                            <span className="err_msg">
                                                                <FaExclamationCircle />{" "}
                                                                {pwdErrors.confirmNewPassword.message}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="form_footer_row">
                                                    <CustomButton
                                                        btnType="submit"
                                                        btnTitle="Update Password"
                                                        btnStyle="btn_navy_outline"
                                                        btnSize="size_sm"
                                                        icon={<FaLock />}
                                                        className="btn_mobile_full"
                                                    />
                                                </div>
                                            </form>
                                        </div>
                                    </motion.div>
                                )}

                                {/* ============== 2. ORDER HISTORY SECTION ============== */}
                                {activeSection === "orders" && (
                                    <motion.div
                                        key="orders"
                                        className="portal_card"
                                        initial={{ opacity: 0, y: 16 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.3, ease: EASE }}
                                    >
                                        <div className="portal_card_head with_controls">
                                            <div>
                                                <h2>Order History</h2>
                                                <p>Track order statuses, invoices, and repeat previous orders.</p>
                                            </div>

                                            <div className="status_filter_pills">
                                                {ORDER_STATUS_FILTERS.map((status) => (
                                                    <button
                                                        key={status}
                                                        type="button"
                                                        className={`filter_chip ${orderFilter === status ? "active" : ""
                                                            }`}
                                                        onClick={() => setOrderFilter(status)}
                                                    >
                                                        {status}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {filteredOrders.length > 0 ? (
                                            <div className="orders_list">
                                                {filteredOrders.map((order) => (
                                                    <div key={order.id} className="order_row_card">
                                                        <div className="order_top_bar">
                                                            <div className="order_id_group">
                                                                <strong>Order #{order.id}</strong>
                                                                <span>Placed on {order.date}</span>
                                                            </div>
                                                            <span
                                                                className={`status_badge status_${order.status.toLowerCase()}`}
                                                            >
                                                                {order.status}
                                                            </span>
                                                        </div>

                                                        <div className="order_items_preview">
                                                            {order.items.map((item) => (
                                                                <div key={item.sku} className="ord_item_line">
                                                                    <div>
                                                                        <strong>{item.name}</strong>
                                                                        <span>
                                                                            SKU: {item.sku} &bull; {item.meta}
                                                                        </span>
                                                                    </div>
                                                                    <span className="line_amt">
                                                                        {formatCurrency(
                                                                            item.unitPrice * item.quantity
                                                                        )}
                                                                    </span>
                                                                </div>
                                                            ))}
                                                        </div>

                                                        <div className="order_bottom_bar">
                                                            <div className="order_total_col">
                                                                <span>Order Total</span>
                                                                <strong>{formatCurrency(order.total)}</strong>
                                                            </div>

                                                            <div className="order_btns">
                                                                <CustomButton
                                                                    btnTitle="Details"
                                                                    btnStyle="btn_white_outline"
                                                                    btnSize="size_xs"
                                                                    icon={<FaEye />}
                                                                    btnClick={() => setSelectedOrder(order)}
                                                                />
                                                                <CustomButton
                                                                    btnTitle="Reorder"
                                                                    btnStyle="btn_navy_filled"
                                                                    btnSize="size_xs"
                                                                    icon={<FaRedoAlt />}
                                                                    btnClick={() => {
                                                                        toast.success(
                                                                            `Added items from #${order.id} to cart!`
                                                                        );
                                                                        navigate("/cart");
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="portal_empty_state">
                                                <FaBoxOpen />
                                                <p>No orders found for the selected status.</p>
                                            </div>
                                        )}
                                    </motion.div>
                                )}

                                {/* ============== 3. SAVED ADDRESSES SECTION ============== */}
                                {activeSection === "addresses" && (
                                    <motion.div
                                        key="addresses"
                                        className="portal_card"
                                        initial={{ opacity: 0, y: 16 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.3, ease: EASE }}
                                    >
                                        <div className="portal_card_head with_controls">
                                            <div>
                                                <h2>Saved Addresses</h2>
                                                <p>Manage shipping and billing addresses for faster checkout.</p>
                                            </div>

                                            <CustomButton
                                                btnTitle="Add New Address"
                                                btnStyle="btn_navy_filled"
                                                btnSize="size_sm"
                                                icon={<FaPlus />}
                                                btnClick={() => {
                                                    setEditingAddress(null);
                                                    navigate("/account/update-address");
                                                }}
                                            />
                                        </div>

                                        {addresses.length > 0 ? (
                                            <div className="addresses_grid">
                                                {addresses.map((addr) => (
                                                    <div
                                                        key={addr.id}
                                                        className={`address_card ${addr.isDefault ? "is_default" : ""
                                                            }`}
                                                    >
                                                        <div className="addr_card_top">
                                                            <div className="addr_badges">
                                                                <span className="type_pill">{addr.type}</span>
                                                                {addr.isDefault && (
                                                                    <span className="default_pill">
                                                                        <FaCheckCircle /> Default
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <button
                                                                type="button"
                                                                className="del_addr_btn"
                                                                onClick={() => setDeleteTargetAddress(addr)}
                                                                aria-label={`Delete ${addr.label}`}
                                                            >
                                                                <FaTrashAlt />
                                                            </button>
                                                        </div>

                                                        <h3>{addr.label || `${addr.suburb} Address`}</h3>
                                                        <p className="addr_lines">
                                                            <strong>
                                                                {addr.firstName} {addr.lastName}
                                                            </strong>
                                                            {addr.company && <span>{addr.company}</span>}
                                                            <span>{addr.street}</span>
                                                            <span>
                                                                {addr.suburb}, {addr.state} {addr.postcode}
                                                            </span>
                                                            <span>Phone: {addr.phone}</span>
                                                        </p>

                                                        <div className="addr_actions">
                                                            <CustomButton
                                                                btnTitle="Edit Address"
                                                                btnStyle="btn_navy_outline"
                                                                btnSize="size_xs"
                                                                icon={<FaEdit />}
                                                                btnClick={() => {
                                                                    setEditingAddress(addr);
                                                                    navigate("/account/update-address");
                                                                }}
                                                            />
                                                            {!addr.isDefault && (
                                                                <button
                                                                    type="button"
                                                                    className="set_default_link"
                                                                    onClick={() =>
                                                                        handleSetDefaultAddress(addr.id)
                                                                    }
                                                                >
                                                                    Set as Default
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="portal_empty_state">
                                                <FaMapMarkerAlt />
                                                <p>You have no saved addresses yet.</p>
                                            </div>
                                        )}
                                    </motion.div>
                                )}

                                {/* ============== 4. ADD / UPDATE ADDRESS FORM ============== */}
                                {activeSection === "update-address" && (
                                    <motion.div
                                        key="update-address"
                                        className="portal_card"
                                        initial={{ opacity: 0, y: 16 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.3, ease: EASE }}
                                    >
                                        <div className="portal_card_head with_controls">
                                            <div>
                                                <h2>
                                                    {editingAddress
                                                        ? `Update Address — ${editingAddress.label}`
                                                        : "Add / Update Delivery Address"}
                                                </h2>
                                                <p>
                                                    Save an Australian shipping or billing address to your
                                                    account.
                                                </p>
                                            </div>

                                            <CustomButton
                                                btnTitle="View Saved Addresses"
                                                btnStyle="btn_white_outline"
                                                btnSize="size_xs"
                                                btnClick={() => {
                                                    setEditingAddress(null);
                                                    navigate("/account/addresses");
                                                }}
                                            />
                                        </div>

                                        <form
                                            className="portal_form"
                                            onSubmit={handleAddressSubmit(onSaveAddress)}
                                            noValidate
                                        >
                                            <div className="form_two_col">
                                                <div
                                                    className={`form_field ${addressErrors.label ? "has_error" : ""
                                                        }`}
                                                >
                                                    <label>
                                                        Address Label <span className="req">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. Sydney Head Office, Warehouse"
                                                        {...registerAddress("label", {
                                                            required: "Address label is required."
                                                        })}
                                                    />
                                                    {addressErrors.label && (
                                                        <span className="err_msg">
                                                            <FaExclamationCircle />{" "}
                                                            {addressErrors.label.message}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="form_field">
                                                    <label>Address Type</label>
                                                    <Controller
                                                        name="type"
                                                        control={addressControl}
                                                        render={({ field }) => (
                                                            <CustomDropdown
                                                                options={ADDRESS_TYPE_OPTIONS}
                                                                value={field.value}
                                                                fieldName="type"
                                                                placeholder="Select Type"
                                                                onSelect={(_, val) => field.onChange(val)}
                                                            />
                                                        )}
                                                    />
                                                </div>
                                            </div>

                                            <div className="form_two_col">
                                                <div
                                                    className={`form_field ${addressErrors.firstName ? "has_error" : ""
                                                        }`}
                                                >
                                                    <label>
                                                        First Name <span className="req">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        placeholder="Recipient first name"
                                                        {...registerAddress("firstName", {
                                                            required: "First name is required."
                                                        })}
                                                    />
                                                    {addressErrors.firstName && (
                                                        <span className="err_msg">
                                                            <FaExclamationCircle />{" "}
                                                            {addressErrors.firstName.message}
                                                        </span>
                                                    )}
                                                </div>

                                                <div
                                                    className={`form_field ${addressErrors.lastName ? "has_error" : ""
                                                        }`}
                                                >
                                                    <label>
                                                        Last Name <span className="req">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        placeholder="Recipient last name"
                                                        {...registerAddress("lastName", {
                                                            required: "Last name is required."
                                                        })}
                                                    />
                                                    {addressErrors.lastName && (
                                                        <span className="err_msg">
                                                            <FaExclamationCircle />{" "}
                                                            {addressErrors.lastName.message}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="form_two_col">
                                                <div className="form_field">
                                                    <label>Company Name</label>
                                                    <input
                                                        type="text"
                                                        placeholder="Company / Organisation"
                                                        {...registerAddress("company")}
                                                    />
                                                </div>

                                                <div
                                                    className={`form_field ${addressErrors.phone ? "has_error" : ""
                                                        }`}
                                                >
                                                    <label>
                                                        Contact Phone <span className="req">*</span>
                                                    </label>
                                                    <input
                                                        type="tel"
                                                        placeholder="04XX XXX XXX"
                                                        {...registerAddress("phone", {
                                                            required: "Phone number is required."
                                                        })}
                                                    />
                                                    {addressErrors.phone && (
                                                        <span className="err_msg">
                                                            <FaExclamationCircle />{" "}
                                                            {addressErrors.phone.message}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div
                                                className={`form_field ${addressErrors.street ? "has_error" : ""
                                                    }`}
                                            >
                                                <label>
                                                    Street Address <span className="req">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    placeholder="Unit, Building, Street Number & Name"
                                                    {...registerAddress("street", {
                                                        required: "Street address is required."
                                                    })}
                                                />
                                                {addressErrors.street && (
                                                    <span className="err_msg">
                                                        <FaExclamationCircle />{" "}
                                                        {addressErrors.street.message}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="form_three_col">
                                                <div
                                                    className={`form_field ${addressErrors.suburb ? "has_error" : ""
                                                        }`}
                                                >
                                                    <label>
                                                        Suburb / City <span className="req">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. Sydney"
                                                        {...registerAddress("suburb", {
                                                            required: "Suburb / city is required."
                                                        })}
                                                    />
                                                    {addressErrors.suburb && (
                                                        <span className="err_msg">
                                                            <FaExclamationCircle />{" "}
                                                            {addressErrors.suburb.message}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="form_field">
                                                    <label>
                                                        State / Territory <span className="req">*</span>
                                                    </label>
                                                    <Controller
                                                        name="state"
                                                        control={addressControl}
                                                        rules={{ required: "State is required." }}
                                                        render={({ field }) => (
                                                            <CustomDropdown
                                                                options={AU_STATE_OPTIONS}
                                                                value={field.value}
                                                                fieldName="state"
                                                                placeholder="Select State"
                                                                onSelect={(_, val) => field.onChange(val)}
                                                            />
                                                        )}
                                                    />
                                                </div>

                                                <div
                                                    className={`form_field ${addressErrors.postcode ? "has_error" : ""
                                                        }`}
                                                >
                                                    <label>
                                                        Postcode <span className="req">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        maxLength={4}
                                                        placeholder="e.g. 2000"
                                                        {...registerAddress("postcode", {
                                                            required: "Postcode is required.",
                                                            pattern: {
                                                                value: /^\d{4}$/,
                                                                message: "Enter a 4-digit AU postcode."
                                                            }
                                                        })}
                                                    />
                                                    {addressErrors.postcode && (
                                                        <span className="err_msg">
                                                            <FaExclamationCircle />{" "}
                                                            {addressErrors.postcode.message}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <label className="inline_checkbox">
                                                <input
                                                    type="checkbox"
                                                    {...registerAddress("isDefault")}
                                                />
                                                <span>Set as default delivery address</span>
                                            </label>

                                            <div className="form_footer_row">
                                                {editingAddress && (
                                                    <CustomButton
                                                        btnTitle="Cancel Edit"
                                                        btnStyle="btn_white_outline"
                                                        btnSize="size_sm"
                                                        btnClick={() => {
                                                            setEditingAddress(null);
                                                            navigate("/account/addresses");
                                                        }}
                                                    />
                                                )}
                                                <CustomButton
                                                    btnType="submit"
                                                    btnTitle={
                                                        editingAddress
                                                            ? "Update Address"
                                                            : "Save Address"
                                                    }
                                                    btnStyle="btn_navy_filled"
                                                    btnSize="size_sm"
                                                    className="btn_mobile_full"
                                                />
                                            </div>
                                        </form>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </section>

            {/* Order Detail Modal */}
            <CustomModal
                isOpen={Boolean(selectedOrder)}
                onClose={() => setSelectedOrder(null)}
                title={selectedOrder ? `Order Details — #${selectedOrder.id}` : "Order Details"}
                headerSizeClassName="medium"
                bodyContent={
                    selectedOrder && (
                        <div className="order_detail_modal_body">
                            <div className="ord_modal_meta">
                                <span>
                                    Date: <strong>{selectedOrder.date}</strong>
                                </span>
                                <span>
                                    Status: <strong>{selectedOrder.status}</strong>
                                </span>
                                <span>
                                    Payment: <strong>{selectedOrder.paymentStatus}</strong>
                                </span>
                            </div>
                            <p className="ord_modal_addr">
                                <strong>Delivery Address:</strong> {selectedOrder.shippingAddress}
                            </p>
                            <div className="ord_modal_items">
                                {selectedOrder.items.map((item) => (
                                    <div key={item.sku} className="ord_modal_item_row">
                                        <div>
                                            <strong>{item.name}</strong>
                                            <span>
                                                SKU: {item.sku} &bull; {item.meta}
                                            </span>
                                        </div>
                                        <strong>
                                            {formatCurrency(item.unitPrice * item.quantity)}
                                        </strong>
                                    </div>
                                ))}
                            </div>
                            <div className="ord_modal_totals">
                                <div>
                                    <span>Shipping</span>
                                    <strong>{formatCurrency(selectedOrder.shippingCost)}</strong>
                                </div>
                                <div className="grand">
                                    <span>Total Paid</span>
                                    <strong>{formatCurrency(selectedOrder.total)}</strong>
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

            {/* Delete Address Confirmation Modal */}
            <CustomModal
                isOpen={Boolean(deleteTargetAddress)}
                onClose={() => setDeleteTargetAddress(null)}
                title="Delete Saved Address?"
                headerSizeClassName="small"
                bodyContent={
                    <p style={{ fontSize: 14, lineHeight: 1.65 }}>
                        Are you sure you want to remove{" "}
                        <strong>{deleteTargetAddress?.label}</strong> from your saved addresses?
                    </p>
                }
                footerButtons={
                    <>
                        <CustomButton
                            btnTitle="Cancel"
                            btnStyle="btn_white_outline"
                            btnSize="size_sm"
                            btnClick={() => setDeleteTargetAddress(null)}
                        />
                        <CustomButton
                            btnTitle="Delete Address"
                            btnStyle="btn_danger_filled"
                            btnSize="size_sm"
                            btnClick={handleConfirmDeleteAddress}
                        />
                    </>
                }
            />
        </div>
    );
};