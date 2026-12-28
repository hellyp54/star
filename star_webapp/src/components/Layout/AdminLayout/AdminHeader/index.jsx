// src\components\Layout\AdminLayout\AdminHeader\index.jsx
import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
    FaBars,
    FaSearch,
    FaBell,
    FaChevronDown,
    FaChevronRight,
    FaSignOutAlt,
    FaExternalLinkAlt,
    FaUserShield,
    FaCheckDouble,
    FaTimes,
    FaArrowRight
} from "react-icons/fa";
import "./adminHeader.scss";

export default function AdminHeader({
    pageTitle = "Dashboard",
    adminUser = {},
    notifications = [],
    searchValue = "",
    onSearchChange = () => { },
    onMarkAllRead = () => { },
    onToggleMobileSidebar = () => { },
    onLogout = () => { }
}) {
    const [notifOpen, setNotifOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);

    const notifRef = useRef(null);
    const profileRef = useRef(null);
    const navigate = useNavigate();

    const unreadCount = notifications.filter((n) => n.unread).length;

    const initials = (adminUser?.name || "AU")
        .split(" ")
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();

    const handleViewAllNotifications = () => {
        setNotifOpen(false);
        navigate("/admin/notifications");
    };

    useEffect(() => {
        const handleOutside = (e) => {
            if (notifRef.current && !notifRef.current.contains(e.target)) {
                setNotifOpen(false);
            }
            if (profileRef.current && !profileRef.current.contains(e.target)) {
                setProfileOpen(false);
            }
        };

        const handleEsc = (e) => {
            if (e.key === "Escape") {
                setNotifOpen(false);
                setProfileOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutside);
        window.addEventListener("keydown", handleEsc);
        return () => {
            document.removeEventListener("mousedown", handleOutside);
            window.removeEventListener("keydown", handleEsc);
        };
    }, []);

    return (
        <header className="admin_top_header">
            <div className="admin_header_left">
                <button
                    type="button"
                    className="header_burger_btn"
                    onClick={onToggleMobileSidebar}
                    aria-label="Open admin menu"
                >
                    <FaBars />
                </button>

                {/* Single Clean Breadcrumb (No Duplicate Page Heading) */}
                <nav className="header_breadcrumb_nav" aria-label="Admin breadcrumb">
                    <Link to="/admin" className="bc_root">
                        Admin
                    </Link>
                    <FaChevronRight className="bc_sep" />
                    <span className="bc_current">{pageTitle}</span>
                </nav>
            </div>

            {/* Global Admin Search */}
            <div className="admin_header_search">
                <FaSearch className="search_ico" />
                <input
                    type="text"
                    placeholder="Search orders, SKUs, offers, customers..."
                    value={searchValue}
                    onChange={(e) => onSearchChange(e.target.value)}
                    aria-label="Search admin panel"
                />
                {searchValue && (
                    <button
                        type="button"
                        className="clear_search_btn"
                        onClick={() => onSearchChange("")}
                        aria-label="Clear search"
                    >
                        <FaTimes />
                    </button>
                )}
            </div>

            {/* Right Controls: Notifications & Admin Profile */}
            <div className="admin_header_right">
                {/* Notifications Dropdown */}
                <div className="header_dropdown_wrap" ref={notifRef}>
                    <button
                        type="button"
                        className={`header_icon_circle ${notifOpen ? "active" : ""}`}
                        onClick={() => {
                            setProfileOpen(false);
                            setNotifOpen((prev) => !prev);
                        }}
                        aria-label="Notifications"
                    >
                        <FaBell />
                        {unreadCount > 0 && <span className="notif_badge">{unreadCount}</span>}
                    </button>

                    <AnimatePresence>
                        {notifOpen && (
                            <motion.div
                                className="header_popover_panel notif_panel"
                                initial={{ opacity: 0, y: 8, scale: 0.97 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 6, scale: 0.97 }}
                                transition={{ duration: 0.18 }}
                            >
                                <div className="popover_head">
                                    <strong>Notifications ({unreadCount})</strong>
                                    {unreadCount > 0 && (
                                        <button
                                            type="button"
                                            className="mark_read_btn"
                                            onClick={onMarkAllRead}
                                        >
                                            <FaCheckDouble /> Mark all read
                                        </button>
                                    )}
                                </div>

                                <div className="notif_list">
                                    {notifications.map((item) => (
                                        <div
                                            key={item.id}
                                            className={`notif_item ${item.unread ? "unread" : ""}`}
                                        >
                                            <div className="notif_item_top">
                                                <strong>{item.title}</strong>
                                                <span>{item.time}</span>
                                            </div>
                                            <p>{item.desc}</p>
                                        </div>
                                    ))}
                                </div>
                                {/* Add at the bottom of your Notification Dropdown Panel */}
                                <div className="admin_noti_dropdown_footer">
                                    <button
                                        type="button"
                                        className="view_all_noti_btn"
                                        onClick={handleViewAllNotifications}
                                    >
                                        <span>View All Notifications</span>
                                        <FaArrowRight />
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Admin Profile Dropdown */}
                <div className="header_dropdown_wrap" ref={profileRef}>
                    <button
                        type="button"
                        className={`admin_profile_pill ${profileOpen ? "active" : ""}`}
                        onClick={() => {
                            setNotifOpen(false);
                            setProfileOpen((prev) => !prev);
                        }}
                        aria-expanded={profileOpen}
                    >
                        <span className="profile_avatar">{initials}</span>
                        <div className="profile_text">
                            <strong>{adminUser?.name || "Admin User"}</strong>
                            <span>{adminUser?.role || "Administrator"}</span>
                        </div>
                        <FaChevronDown
                            className={`profile_chev ${profileOpen ? "rotated" : ""}`}
                        />
                    </button>

                    <AnimatePresence>
                        {profileOpen && (
                            <motion.div
                                className="header_popover_panel profile_panel"
                                initial={{ opacity: 0, y: 8, scale: 0.97 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 6, scale: 0.97 }}
                                transition={{ duration: 0.18 }}
                            >
                                <div className="popover_user_meta">
                                    <span className="shield_ico">
                                        <FaUserShield />
                                    </span>
                                    <div>
                                        <strong>{adminUser?.name}</strong>
                                        <span>{adminUser?.email}</span>
                                    </div>
                                </div>

                                <div className="popover_menu_links">
                                    <Link
                                        to="/"
                                        target="_blank"
                                        rel="noreferrer"
                                        className="pop_link_btn"
                                        onClick={() => setProfileOpen(false)}
                                    >
                                        <FaExternalLinkAlt />
                                        <span>Open Storefront</span>
                                    </Link>
                                    <button
                                        type="button"
                                        className="pop_link_btn is_danger"
                                        onClick={onLogout}
                                    >
                                        <FaSignOutAlt />
                                        <span>Sign Out</span>
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </header>
    );
};