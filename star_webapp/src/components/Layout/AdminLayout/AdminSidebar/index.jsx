// src\components\Layout\AdminLayout\AdminSidebar\index.jsx
import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
    FaChevronLeft,
    FaChevronRight,
    FaTimes,
    FaExternalLinkAlt,
    FaSignOutAlt
} from "react-icons/fa";
import "./adminSidebar.scss";

export default function AdminSidebar({
    navGroups = [],
    adminUser = {},
    isCollapsed = false,
    isMobileOpen = false,
    onToggleCollapse = () => { },
    onCloseMobile = () => { },
    onLogout = () => { }
}) {
    const location = useLocation();

    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === "Escape" && isMobileOpen) onCloseMobile();
        };
        window.addEventListener("keydown", handleEsc);
        return () => window.removeEventListener("keydown", handleEsc);
    }, [isMobileOpen, onCloseMobile]);

    const isDashboardRoute =
        location.pathname === "/admin" ||
        location.pathname === "/admin/" ||
        location.pathname === "/admin/dashboard";

    const renderNavContent = (collapsed = false, isMobile = false) => (
        <>
            {/* Brand Header */}
            <div className="sidebar_brand_head">
                <Link
                    to="/admin"
                    className="brand_link"
                    onClick={isMobile ? onCloseMobile : undefined}
                >
                    <img
                        src="/assets/images/logo.png"
                        alt="Star Promotional Products"
                        className="sidebar_logo_img"
                    />
                    {!collapsed && <span className="admin_env_badge">Admin</span>}
                </Link>

                {isMobile ? (
                    <button
                        type="button"
                        className="sidebar_icon_btn"
                        onClick={onCloseMobile}
                        aria-label="Close admin sidebar"
                    >
                        <FaTimes />
                    </button>
                ) : (
                    <button
                        type="button"
                        className="sidebar_icon_btn collapse_btn"
                        onClick={onToggleCollapse}
                        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                    >
                        {collapsed ? <FaChevronRight /> : <FaChevronLeft />}
                    </button>
                )}
            </div>

            {/* Scrollable Navigation Groups */}
            <nav className="sidebar_nav_scroll" aria-label="Admin navigation">
                {navGroups.map((group) => (
                    <div key={group.groupLabel} className="nav_group_block">
                        {!collapsed && (
                            <span className="nav_group_title">{group.groupLabel}</span>
                        )}

                        <ul className="nav_group_list">
                            {group.items.map((item) => {
                                const checkActive = ({ isActive }) =>
                                    item.id === "dashboard"
                                        ? isDashboardRoute
                                        : isActive;

                                return (
                                    <li key={item.id}>
                                        <NavLink
                                            to={item.path}
                                            end={Boolean(item.exact)}
                                            className={(navProps) =>
                                                `admin_nav_link ${checkActive(navProps) ? "active" : ""
                                                }`
                                            }
                                            title={collapsed ? item.label : undefined}
                                            onClick={isMobile ? onCloseMobile : undefined}
                                        >
                                            <span className="nav_ico">{item.icon}</span>
                                            {!collapsed && (
                                                <>
                                                    <span className="nav_lbl">{item.label}</span>
                                                    {item.badge && (
                                                        <span className="nav_badge">
                                                            {item.badge}
                                                        </span>
                                                    )}
                                                </>
                                            )}
                                        </NavLink>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </nav>

            {/* Bottom Storefront Link & Logout */}
            <div className="sidebar_footer_area">
                <Link
                    to="/"
                    target="_blank"
                    rel="noreferrer"
                    className="footer_action_link"
                    title={collapsed ? "View Live Storefront" : undefined}
                >
                    <FaExternalLinkAlt />
                    {!collapsed && <span>View Storefront</span>}
                </Link>

                <button
                    type="button"
                    className="footer_logout_btn"
                    onClick={onLogout}
                    title={collapsed ? "Logout" : undefined}
                >
                    <FaSignOutAlt />
                    {!collapsed && (
                        <span>
                            Logout{adminUser?.name ? ` (${adminUser.name.split(" ")[0]})` : ""}
                        </span>
                    )}
                </button>
            </div>
        </>
    );

    const mobilePortal =
        typeof document !== "undefined"
            ? createPortal(
                <AnimatePresence>
                    {isMobileOpen && (
                        <>
                            <motion.div
                                className="admin_sidebar_backdrop"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={onCloseMobile}
                            />
                            <motion.aside
                                className="admin_sidebar_drawer_mobile"
                                aria-label="Mobile admin navigation"
                                initial={{ x: "-100%" }}
                                animate={{ x: 0 }}
                                exit={{ x: "-100%" }}
                                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                            >
                                {renderNavContent(false, true)}
                            </motion.aside>
                        </>
                    )}
                </AnimatePresence>,
                document.body
            )
            : null;

    return (
        <>
            <aside
                className={`admin_sidebar_desktop ${isCollapsed ? "is_collapsed" : ""}`}
                aria-label="Admin sidebar"
            >
                {renderNavContent(isCollapsed, false)}
            </aside>

            {mobilePortal}
        </>
    );
};