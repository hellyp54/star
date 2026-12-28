// src\components\Layout\AdminLayout\index.jsx
import React, { useState, useEffect, useMemo } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
    FaThLarge,
    FaBoxOpen,
    FaTags,
    FaLayerGroup,
    FaPercent,
    FaShoppingBag,
    FaFileInvoiceDollar,
    FaUsers,
    FaPalette,
    FaEnvelopeOpenText,
    FaCog,
    FaBell
} from "react-icons/fa";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";
import "./adminLayout.scss";

const getStoredAdmin = () => {
    try {
        const stored = JSON.parse(localStorage.getItem("tokenData"));
        if (stored?.accessToken) {
            return {
                name: `${stored.firstName || "Admin"} ${stored.lastName || "User"}`.trim(),
                email: stored.email || "admin@starpromotions.com.au",
                role: stored.role || "Administrator"
            };
        }
    } catch {
        // fallback below
    }
    return {
        name: "Admin User",
        email: "admin@starpromotions.com.au",
        role: "Super Admin"
    };
};

const ADMIN_NAV_GROUPS = [
    {
        groupLabel: "Overview",
        items: [
            {
                id: "dashboard",
                label: "Dashboard",
                path: "/admin",
                exact: true,
                icon: <FaThLarge />
            }
        ]
    },
    {
        groupLabel: "Catalog & Sales",
        items: [
            {
                id: "products",
                label: "Products",
                path: "/admin/products",
                icon: <FaBoxOpen />,
                badge: "1,420"
            },
            {
                id: "categories",
                label: "Categories",
                path: "/admin/categories",
                icon: <FaTags />
            },
            {
                id: "subcategories",
                label: "Sub-Categories",
                path: "/admin/sub-categories",
                icon: <FaLayerGroup />
            },
            {
                id: "offers",
                label: "Offers Management",
                path: "/admin/offers",
                icon: <FaPercent />,
                badge: "4"
            },
            {
                id: "orders",
                label: "Orders",
                path: "/admin/orders",
                icon: <FaShoppingBag />,
                badge: "18"
            },
            {
                id: "quotes",
                label: "Quote Requests",
                path: "/admin/quotes",
                icon: <FaFileInvoiceDollar />,
                badge: "6"
            }
        ]
    },
    {
        groupLabel: "Operations",
        items: [
            {
                id: "customers",
                label: "Customers",
                path: "/admin/customers",
                icon: <FaUsers />
            },
            {
                id: "artworks",
                label: "Artwork Proofs",
                path: "/admin/artworks",
                icon: <FaPalette />,
                badge: "4"
            },
            {
                id: "enquiries",
                label: "Enquiries",
                path: "/admin/enquiries",
                icon: <FaEnvelopeOpenText />
            },
            {
                id: "notifications",
                label: "Notifications",
                path: "/admin/notifications",
                icon: <FaBell />,
                badge: "3"
            },
            {
                id: "settings",
                label: "Store Settings",
                path: "/admin/settings",
                icon: <FaCog />
            }
        ]
    }
];

const INITIAL_NOTIFICATIONS = [
    {
        id: "noti-1",
        title: "New Wholesale Order #SP-2026-8415",
        desc: "Acme Corporate Events ordered 150 × Academy Polos",
        time: "5 mins ago",
        unread: true
    },
    {
        id: "noti-2",
        title: "Artwork Uploaded for Proof",
        desc: "Vector .AI file submitted for SKU: BG401AE",
        time: "28 mins ago",
        unread: true
    },
    {
        id: "noti-3",
        title: "Sample Request Received",
        desc: "Brisbane client requested 1 pc Basis Womens Hoodie",
        time: "2 hrs ago",
        unread: false
    }
];

export default function AdminLayout() {
    const location = useLocation();
    const navigate = useNavigate();

    // Dynamic states owned by parent AdminLayout
    const [adminUser, setAdminUser] = useState(() => getStoredAdmin());
    const [navGroups] = useState(ADMIN_NAV_GROUPS);
    const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    const [globalSearch, setGlobalSearch] = useState("");

    // Sync admin user on authChange
    useEffect(() => {
        const syncAdmin = () => setAdminUser(getStoredAdmin());
        window.addEventListener("authChange", syncAdmin);
        window.addEventListener("storage", syncAdmin);
        return () => {
            window.removeEventListener("authChange", syncAdmin);
            window.removeEventListener("storage", syncAdmin);
        };
    }, []);

    // Close mobile sidebar on route change
    useEffect(() => {
        setIsMobileSidebarOpen(false);
    }, [location.pathname]);

    // Auto-close mobile drawer when resizing to desktop
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth > 1024 && isMobileSidebarOpen) {
                setIsMobileSidebarOpen(false);
            }
        };
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, [isMobileSidebarOpen]);

    // Lock html & body scroll when mobile sidebar drawer is open
    useEffect(() => {
        const html = document.documentElement;
        const body = document.body;

        if (isMobileSidebarOpen) {
            html.classList.add("admin_scroll_locked");
            body.classList.add("admin_scroll_locked");
        } else {
            html.classList.remove("admin_scroll_locked");
            body.classList.remove("admin_scroll_locked");
        }

        return () => {
            html.classList.remove("admin_scroll_locked");
            body.classList.remove("admin_scroll_locked");
        };
    }, [isMobileSidebarOpen]);

    // Derive active page title dynamically from current route
    const activePageTitle = useMemo(() => {
        const path = location.pathname.replace(/\/+$/, "");
        if (path === "/admin" || path === "/admin/dashboard") return "Dashboard";

        for (const group of navGroups) {
            for (const item of group.items) {
                if (item.path !== "/admin" && path.startsWith(item.path)) {
                    return item.label;
                }
            }
        }
        return "Admin Portal";
    }, [location.pathname, navGroups]);

    const handleMarkAllRead = () => {
        setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
        toast.info("All notifications marked as read.");
    };

    const handleLogout = () => {
        localStorage.removeItem("tokenData");
        window.dispatchEvent(new Event("authChange"));
        setIsMobileSidebarOpen(false);
        toast.info("Signed out of Admin Panel.");
        navigate("/admin/login", { replace: true });
    };

    return (
        <div
            className={`admin_layout_shell ${isSidebarCollapsed ? "sidebar_is_collapsed" : ""
                }`}
        >
            <AdminSidebar
                navGroups={navGroups}
                adminUser={adminUser}
                isCollapsed={isSidebarCollapsed}
                isMobileOpen={isMobileSidebarOpen}
                onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
                onCloseMobile={() => setIsMobileSidebarOpen(false)}
                onLogout={handleLogout}
            />

            <div className="admin_main_column">
                <AdminHeader
                    pageTitle={activePageTitle}
                    adminUser={adminUser}
                    notifications={notifications}
                    searchValue={globalSearch}
                    onSearchChange={setGlobalSearch}
                    onMarkAllRead={handleMarkAllRead}
                    onToggleMobileSidebar={() => setIsMobileSidebarOpen((prev) => !prev)}
                    onToggleDesktopCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
                    isDesktopCollapsed={isSidebarCollapsed}
                    onLogout={handleLogout}
                />

                <main className="admin_page_content">
                    <Outlet
                        context={{
                            adminUser,
                            globalSearch,
                            setGlobalSearch
                        }}
                    />
                </main>
            </div>
        </div>
    );
};