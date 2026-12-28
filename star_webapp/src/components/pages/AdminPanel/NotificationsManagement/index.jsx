// src\components\pages\AdminPanel\NotificationsManagement\index.jsx
import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "react-toastify";
import {
    FaBell,
    FaCheckDouble,
    FaCheck,
    FaEnvelopeOpen,
    FaTrashAlt,
    FaVolumeUp,
    FaVolumeMute,
    FaShoppingBag,
    FaFileInvoiceDollar,
    FaPalette,
    FaEnvelopeOpenText,
    FaCog,
    FaSearch,
    FaTimes,
    FaArrowRight,
    FaEye,
    FaInbox,
    FaBolt
} from "react-icons/fa";
import CustomButton from "../../../CustomCompos/CustomButton";
import CustomModal from "../../../CustomCompos/CustomModal";
import CustomPagination from "../../../CustomCompos/CustomPagination";
import Loader from "../../../CustomCompos/Loader";
import { playNotificationSound, isNotificationSoundEnabled, setNotificationSoundEnabled } from "../../../../utlis/notificationSound";
import "./notificationsManagement.scss";

const EASE = [0.16, 1, 0.3, 1];
const NOTIFICATIONS_STORAGE_KEY = "sp_admin_notifications";

const TYPE_META = {
    Order: {
        label: "Order",
        icon: <FaShoppingBag />,
        badgeClass: "sp_badge sp_badge_navy",
        route: "/admin/orders"
    },
    Quote: {
        label: "Quote",
        icon: <FaFileInvoiceDollar />,
        badgeClass: "sp_badge sp_badge_gold",
        route: "/admin/quotes"
    },
    Artwork: {
        label: "Artwork",
        icon: <FaPalette />,
        badgeClass: "sp_badge sp_badge_blue",
        route: "/admin/artworks"
    },
    Enquiry: {
        label: "Enquiry",
        icon: <FaEnvelopeOpenText />,
        badgeClass: "sp_badge sp_badge_green",
        route: "/admin/enquiries"
    },
    System: {
        label: "System",
        icon: <FaCog />,
        badgeClass: "sp_badge sp_badge_gray",
        route: "/admin/settings"
    }
};

const INITIAL_NOTIFICATIONS = [
    {
        id: "NOTI-1005",
        type: "Order",
        priority: "High",
        title: "New Wholesale Order #SP-2026-8415",
        message:
            "Brisbane Corporate Events placed a 150-unit order for Academy Womens Short Sleeve Polo (AUD $4,235.00).",
        referenceId: "SP-2026-8415",
        actorName: "Daniel Brooks",
        createdAt: "24/12/2026 • 07:45 PM",
        isRead: false,
        seenAt: ""
    },
    {
        id: "NOTI-1004",
        type: "Artwork",
        priority: "High",
        title: "Artwork Uploaded for Digital Proof",
        message:
            "Client uploaded vector file 'suncorp-summit-logo.png' for Quote #QT-2026-501 (SKU: BG401AE).",
        referenceId: "PRF-2026-299",
        actorName: "Rachel Donovan",
        createdAt: "24/12/2026 • 06:20 PM",
        isRead: false,
        seenAt: ""
    },
    {
        id: "NOTI-1003",
        type: "Quote",
        priority: "Medium",
        title: "New Cart Quote Request #QT-2026-501",
        message:
            "Suncorp Events QLD requested bulk pricing for 200x Aeronaut Backpack 25 & 200x Summit Bottles.",
        referenceId: "QT-2026-501",
        actorName: "Rachel Donovan",
        createdAt: "24/12/2026 • 04:10 PM",
        isRead: false,
        seenAt: ""
    },
    {
        id: "NOTI-1002",
        type: "Enquiry",
        priority: "Medium",
        title: "New Customer Enquiry #ENQ-2041",
        message:
            "Daniel Brooks asked about split delivery options across two Brisbane CBD offices.",
        referenceId: "ENQ-2041",
        actorName: "Daniel Brooks",
        createdAt: "23/12/2026 • 02:35 PM",
        isRead: true,
        seenAt: "23/12/2026 • 03:00 PM"
    },
    {
        id: "NOTI-1001",
        type: "System",
        priority: "Low",
        title: "Store Shipping Rates Updated",
        message:
            "Australian state flat freight rates were synced with the Shopping Cart Estimator.",
        referenceId: "SETTINGS",
        actorName: "Admin User",
        createdAt: "22/12/2026 • 11:15 AM",
        isRead: true,
        seenAt: "22/12/2026 • 11:20 AM"
    }
];

const SIMULATED_ALERTS = [
    {
        type: "Order",
        priority: "High",
        title: "Urgent Order #SP-2026-8419 Received",
        message:
            "Harbour Health Group placed a rush order for 80x Brushed Fleece Hoodies (AUD $3,144.00).",
        referenceId: "SP-2026-8419",
        actorName: "Chloe Turner"
    },
    {
        type: "Artwork",
        priority: "High",
        title: "Client Approved Proof #PRF-2026-301",
        message:
            "Daniel Brooks approved v2 digital stitch proof for Order #SP-2026-8415. Ready for production.",
        referenceId: "PRF-2026-301",
        actorName: "Daniel Brooks"
    },
    {
        type: "Quote",
        priority: "Medium",
        title: "New Quote Request #QT-2026-504",
        message:
            "Pacific Logistics requested pricing for 500x Custom Printed Calico Tote Bags delivered to Sydney.",
        referenceId: "QT-2026-504",
        actorName: "Nathan Wallace"
    }
];

const getCurrentTimestamp = () => {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy = now.getFullYear();
    const time = now.toLocaleTimeString("en-AU", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });
    return `${dd}/${mm}/${yyyy} • ${time}`;
};

export default function NotificationsManagement() {
    const navigate = useNavigate();
    const { globalSearch = "" } = useOutletContext() || {};

    const [notifications, setNotifications] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [localSearch, setLocalSearch] = useState("");
    const [readFilter, setReadFilter] = useState("All"); // "All" | "Unread" | "Read"
    const [typeFilter, setTypeFilter] = useState("All"); // "All" | "Order" | "Quote" | "Artwork" | "Enquiry" | "System"
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(8);

    const [soundEnabled, setSoundEnabled] = useState(() => isNotificationSoundEnabled());
    const [viewingNoti, setViewingNoti] = useState(null);
    const [deletingNoti, setDeletingNoti] = useState(null);
    const [isClearReadModalOpen, setIsClearReadModalOpen] = useState(false);
    const [livePopupNoti, setLivePopupNoti] = useState(null);

    const popupTimerRef = useRef(null);
    const simIndexRef = useRef(0);

    const persistNotifications = (nextList) => {
        try {
            localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(nextList));
            window.dispatchEvent(new Event("adminNotificationsChange"));
        } catch {
            // ignore storage errors
        }
    };

    // ================= GET ALL NOTIFICATIONS =================
    useEffect(() => {
        let isMounted = true;
        const fetchNotifications = async () => {
            setIsLoading(true);
            try {
                /**
                 * REPLACE WITH YOUR GET API CALL:
                 * const { data } = await apiToken.get("/admin/notifications");
                 * setNotifications(data.payload || []);
                 */
                let stored = null;
                try {
                    const parsed = JSON.parse(localStorage.getItem(NOTIFICATIONS_STORAGE_KEY));
                    if (Array.isArray(parsed) && parsed.length > 0) stored = parsed;
                } catch {
                    stored = null;
                }

                if (isMounted) {
                    const initial = stored || INITIAL_NOTIFICATIONS;
                    setNotifications(initial);
                    if (!stored) persistNotifications(initial);
                }
            } finally {
                if (isMounted) setIsLoading(false);
            }
        };

        fetchNotifications();
        return () => {
            isMounted = false;
            if (popupTimerRef.current) clearTimeout(popupTimerRef.current);
        };
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [localSearch, globalSearch, readFilter, typeFilter]);

    const unreadCount = useMemo(
        () => notifications.filter((n) => !n.isRead).length,
        [notifications]
    );

    const readCount = useMemo(
        () => notifications.filter((n) => n.isRead).length,
        [notifications]
    );

    const filteredNotifications = useMemo(() => {
        const query = (localSearch || globalSearch || "").trim().toLowerCase();
        return notifications.filter((n) => {
            if (readFilter === "Unread" && n.isRead) return false;
            if (readFilter === "Read" && !n.isRead) return false;
            if (typeFilter !== "All" && n.type !== typeFilter) return false;
            if (!query) return true;

            return [n.id, n.title, n.message, n.referenceId, n.actorName, n.type].some((field) =>
                String(field || "")
                    .toLowerCase()
                    .includes(query)
            );
        });
    }, [notifications, localSearch, globalSearch, readFilter, typeFilter]);

    const paginatedNotifications = useMemo(() => {
        const start = (currentPage - 1) * rowsPerPage;
        return filteredNotifications.slice(start, start + rowsPerPage);
    }, [filteredNotifications, currentPage, rowsPerPage]);

    // ================= SOUND TOGGLE =================
    const handleToggleSound = () => {
        const next = !soundEnabled;
        setSoundEnabled(next);
        setNotificationSoundEnabled(next);
        if (next) {
            playNotificationSound();
            toast.success("Notification sound enabled.");
        } else {
            toast.info("Notification sound muted.");
        }
    };

    // ================= TRIGGER POP-UP HIGHLIGHT + SOUND =================
    const triggerIncomingNotification = (notiPayload) => {
        const newNoti = {
            ...notiPayload,
            id: `NOTI-${Math.floor(1100 + Math.random() * 8800)}`,
            createdAt: getCurrentTimestamp(),
            isRead: false,
            seenAt: ""
        };

        setNotifications((prev) => {
            const next = [newNoti, ...prev];
            persistNotifications(next);
            return next;
        });

        playNotificationSound();

        setLivePopupNoti(newNoti);
        if (popupTimerRef.current) clearTimeout(popupTimerRef.current);
        popupTimerRef.current = setTimeout(() => {
            setLivePopupNoti(null);
        }, 6500);
    };

    const handleSimulateIncoming = () => {
        const sample = SIMULATED_ALERTS[simIndexRef.current % SIMULATED_ALERTS.length];
        simIndexRef.current += 1;
        triggerIncomingNotification(sample);
    };

    // ================= ONE-WAY MARK AS READ / SEEN =================
    const handleMarkAsRead = (id) => {
        const target = notifications.find((n) => n.id === id);
        if (!target || target.isRead) return;

        const seenTimestamp = getCurrentTimestamp();
        console.log("[NOTIFICATION MARK AS READ]:", { id, isRead: true, seenAt: seenTimestamp });

        /**
         * REPLACE WITH YOUR PATCH API CALL:
         * await apiToken.patch(`/admin/notifications/${id}/read`, { seenAt: seenTimestamp });
         */
        setNotifications((prev) => {
            const next = prev.map((n) =>
                n.id === id ? { ...n, isRead: true, seenAt: seenTimestamp } : n
            );
            persistNotifications(next);
            return next;
        });
    };

    const handleMarkAllRead = () => {
        if (unreadCount === 0) {
            toast.info("All notifications are already read.");
            return;
        }
        const stamp = getCurrentTimestamp();
        console.log("[NOTIFICATIONS MARK ALL READ]:", { seenAt: stamp });

        setNotifications((prev) => {
            const next = prev.map((n) =>
                n.isRead ? n : { ...n, isRead: true, seenAt: stamp }
            );
            persistNotifications(next);
            return next;
        });
        toast.success("All notifications marked as read.");
    };

    // ================= DELETE WITH CONFIRMATION =================
    const handleConfirmDelete = () => {
        if (!deletingNoti) return;
        const targetId = deletingNoti.id;
        console.log("[NOTIFICATION DELETE]:", { id: targetId });

        /**
         * REPLACE WITH YOUR DELETE API CALL:
         * await apiToken.delete(`/admin/notifications/${targetId}`);
         */
        setNotifications((prev) => {
            const next = prev.filter((n) => n.id !== targetId);
            persistNotifications(next);
            return next;
        });

        if (viewingNoti?.id === targetId) setViewingNoti(null);
        setDeletingNoti(null);
        toast.info("Notification deleted.");
    };

    const handleConfirmClearRead = () => {
        if (readCount === 0) {
            setIsClearReadModalOpen(false);
            return;
        }
        console.log("[NOTIFICATIONS CLEAR READ]:", { clearedCount: readCount });

        setNotifications((prev) => {
            const next = prev.filter((n) => !n.isRead);
            persistNotifications(next);
            return next;
        });
        setIsClearReadModalOpen(false);
        toast.info(`Cleared ${readCount} read notification(s).`);
    };

    const handleOpenNotification = (noti) => {
        if (!noti.isRead) {
            handleMarkAsRead(noti.id);
        }
        setViewingNoti({
            ...noti,
            isRead: true,
            seenAt: noti.seenAt || getCurrentTimestamp()
        });
    };

    const handleJumpToModule = (noti) => {
        const targetRoute = TYPE_META[noti.type]?.route || "/admin";
        setViewingNoti(null);
        setLivePopupNoti(null);
        navigate(targetRoute);
    };

    return (
        <div className="notifications_management_page">
            {/* Top Header */}
            <motion.div
                className="noti_top_bar"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: EASE }}
            >
                <div className="noti_heading_col">
                    <div className="heading_title_row">
                        <h1>Notifications Center</h1>
                        <span className="sp_badge sp_badge_navy">{unreadCount} Unread</span>
                    </div>
                    <p>
                        Track real-time order alerts, quote requests, artwork proof approvals,
                        and customer enquiries with sound & pop-up highlights.
                    </p>
                </div>

                <div className="noti_header_actions">
                    <button
                        type="button"
                        className={`sound_toggle_btn ${soundEnabled ? "is_on" : "is_muted"}`}
                        onClick={handleToggleSound}
                        title={
                            soundEnabled ? "Mute notification sound" : "Enable notification sound"
                        }
                    >
                        {soundEnabled ? <FaVolumeUp /> : <FaVolumeMute />}
                        <span>{soundEnabled ? "Sound On" : "Muted"}</span>
                    </button>

                    <CustomButton
                        btnTitle="Test Live Alert"
                        btnStyle="btn_navy_outline"
                        btnSize="size_sm"
                        icon={<FaBolt />}
                        btnClick={handleSimulateIncoming}
                    />

                    <CustomButton
                        btnTitle="Mark All Read"
                        btnStyle="btn_navy_filled"
                        btnSize="size_sm"
                        icon={<FaCheckDouble />}
                        btnClick={handleMarkAllRead}
                    />
                </div>
            </motion.div>

            {/* Filter & Search Toolbar (Clearly Labeled Status & Type Groups) */}
            <div className="noti_toolbar_card">
                <div className="noti_toolbar_top">
                    <div className="noti_search_box">
                        <FaSearch className="s_ico" />
                        <input
                            type="text"
                            placeholder="Search notifications by title, order #, customer, or type..."
                            value={localSearch}
                            onChange={(e) => setLocalSearch(e.target.value)}
                        />
                        {localSearch && (
                            <button
                                type="button"
                                className="clear_btn"
                                onClick={() => setLocalSearch("")}
                                aria-label="Clear search"
                            >
                                <FaTimes />
                            </button>
                        )}
                    </div>

                    <button
                        type="button"
                        className="clear_read_btn"
                        disabled={readCount === 0}
                        onClick={() => setIsClearReadModalOpen(true)}
                    >
                        <FaTrashAlt />
                        <span>Clear Read ({readCount})</span>
                    </button>
                </div>

                <div className="noti_filter_groups_row">
                    <div className="noti_filter_group">
                        <span className="filter_group_lbl">Status:</span>
                        <div className="noti_filter_pills">
                            {["All", "Unread", "Read"].map((status) => (
                                <button
                                    key={status}
                                    type="button"
                                    className={`filter_pill_btn ${readFilter === status ? "active" : ""
                                        }`}
                                    onClick={() => setReadFilter(status)}
                                >
                                    {status}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="noti_filter_group">
                        <span className="filter_group_lbl">Type:</span>
                        <div className="noti_filter_pills">
                            {["All", "Order", "Quote", "Artwork", "Enquiry", "System"].map((t) => (
                                <button
                                    key={t}
                                    type="button"
                                    className={`filter_pill_btn type_pill ${typeFilter === t ? "active" : ""
                                        }`}
                                    onClick={() => setTypeFilter(t)}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Notifications List */}
            {isLoading ? (
                <Loader text="Loading notifications..." />
            ) : paginatedNotifications.length > 0 ? (
                <>
                    <div className="noti_list_stack">
                        <AnimatePresence initial={false}>
                            {paginatedNotifications.map((noti) => {
                                const meta = TYPE_META[noti.type] || TYPE_META.System;
                                return (
                                    <motion.article
                                        key={noti.id}
                                        layout
                                        className={`noti_item_card ${!noti.isRead ? "is_unread" : "is_read"
                                            }`}
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.24, ease: EASE }}
                                    >
                                        <div
                                            className="noti_card_clickable"
                                            onClick={() => handleOpenNotification(noti)}
                                        >
                                            <span
                                                className={`noti_type_icon_box type_${noti.type.toLowerCase()}`}
                                            >
                                                {meta.icon}
                                            </span>

                                            <div className="noti_content_col">
                                                <div className="noti_meta_top">
                                                    {!noti.isRead && (
                                                        <span
                                                            className="unread_pulse_dot"
                                                            title="Unread"
                                                        />
                                                    )}
                                                    <span className={meta.badgeClass}>
                                                        {meta.label}
                                                    </span>
                                                    {noti.referenceId && (
                                                        <span className="sp_badge sp_badge_code">
                                                            #{noti.referenceId}
                                                        </span>
                                                    )}
                                                    {noti.priority === "High" && (
                                                        <span className="sp_badge sp_badge_red">
                                                            High Priority
                                                        </span>
                                                    )}
                                                    <span className="noti_time_txt">
                                                        {noti.createdAt}
                                                    </span>
                                                </div>

                                                <h3 className="noti_title_txt">{noti.title}</h3>
                                                <p className="noti_msg_txt">{noti.message}</p>

                                                <div className="noti_footer_meta">
                                                    <span>
                                                        From: <strong>{noti.actorName}</strong>
                                                    </span>
                                                    <span
                                                        className={`seen_status_tag ${noti.isRead ? "is_seen" : "is_unseen"
                                                            }`}
                                                    >
                                                        {noti.isRead ? (
                                                            <>
                                                                <FaCheck /> Seen{" "}
                                                                {noti.seenAt
                                                                    ? `(${noti.seenAt})`
                                                                    : ""}
                                                            </>
                                                        ) : (
                                                            "Unread"
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="noti_row_actions">
                                            <button
                                                type="button"
                                                className="n_act_btn view_btn"
                                                onClick={() => handleOpenNotification(noti)}
                                                title="View Details"
                                                aria-label="View notification details"
                                            >
                                                <FaEye />
                                            </button>

                                            {!noti.isRead ? (
                                                <button
                                                    type="button"
                                                    className="n_act_btn read_btn"
                                                    onClick={() => handleMarkAsRead(noti.id)}
                                                    title="Mark as Read"
                                                    aria-label="Mark notification as read"
                                                >
                                                    <FaEnvelopeOpen />
                                                </button>
                                            ) : (
                                                <span
                                                    className="n_act_btn read_done_badge"
                                                    title="Already Read"
                                                    aria-label="Already read"
                                                >
                                                    <FaCheck />
                                                </span>
                                            )}

                                            <button
                                                type="button"
                                                className="n_act_btn del_btn"
                                                onClick={() => setDeletingNoti(noti)}
                                                title="Delete Notification"
                                                aria-label="Delete notification"
                                            >
                                                <FaTrashAlt />
                                            </button>
                                        </div>
                                    </motion.article>
                                );
                            })}
                        </AnimatePresence>
                    </div>

                    <div className="noti_pagination_wrap">
                        <CustomPagination
                            totalRows={filteredNotifications.length}
                            currentPage={currentPage}
                            rowsPerPage={rowsPerPage}
                            rowsPerPageOptions={[5, 8, 16, 32]}
                            minRowsToShow={1}
                            onPageChange={(p) => {
                                setCurrentPage(p);
                                window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            onRowsPerPageChange={(size) => {
                                setRowsPerPage(size);
                                setCurrentPage(1);
                            }}
                        />
                    </div>
                </>
            ) : (
                <div className="noti_empty_state">
                    <span className="empty_ico">
                        <FaInbox />
                    </span>
                    <h3>No notifications found</h3>
                    <p>You&rsquo;re all caught up! Adjust your filters or test a live alert.</p>
                </div>
            )}

            {/* ================= NOTIFICATION DETAILS MODAL ================= */}
            <CustomModal
                isOpen={Boolean(viewingNoti)}
                onClose={() => setViewingNoti(null)}
                title={viewingNoti ? `Notification — ${viewingNoti.id}` : "Notification Details"}
                headerSizeClassName="medium"
                bodyContent={
                    viewingNoti && (
                        <div className="noti_detail_modal_body">
                            <div className="noti_detail_badges">
                                <span
                                    className={
                                        (TYPE_META[viewingNoti.type] || TYPE_META.System)
                                            .badgeClass
                                    }
                                >
                                    {viewingNoti.type}
                                </span>
                                {viewingNoti.referenceId && (
                                    <span className="sp_badge sp_badge_code">
                                        #{viewingNoti.referenceId}
                                    </span>
                                )}
                                <span className="sp_badge sp_badge_green">Seen / Read</span>
                            </div>

                            <h3 className="detail_heading">{viewingNoti.title}</h3>
                            <p className="detail_message">{viewingNoti.message}</p>

                            <div className="detail_meta_grid">
                                <div className="meta_cell">
                                    <span>Triggered By</span>
                                    <strong>{viewingNoti.actorName}</strong>
                                </div>
                                <div className="meta_cell">
                                    <span>Received At</span>
                                    <strong>{viewingNoti.createdAt}</strong>
                                </div>
                                <div className="meta_cell">
                                    <span>Seen / Read At</span>
                                    <strong>{viewingNoti.seenAt || "Just now"}</strong>
                                </div>
                                <div className="meta_cell">
                                    <span>Priority</span>
                                    <strong>{viewingNoti.priority}</strong>
                                </div>
                            </div>
                        </div>
                    )
                }
                footerButtons={
                    viewingNoti && (
                        <>
                            <CustomButton
                                btnTitle="Close"
                                btnStyle="btn_white_outline"
                                btnSize="size_sm"
                                btnClick={() => setViewingNoti(null)}
                            />
                            <CustomButton
                                btnTitle={`Open ${viewingNoti.type}`}
                                btnStyle="btn_navy_filled"
                                btnSize="size_sm"
                                icon={<FaArrowRight />}
                                iconPosition="right"
                                btnClick={() => handleJumpToModule(viewingNoti)}
                            />
                        </>
                    )
                }
            />

            {/* ================= DELETE CONFIRMATION MODAL ================= */}
            <CustomModal
                isOpen={Boolean(deletingNoti)}
                onClose={() => setDeletingNoti(null)}
                title="Delete Notification?"
                headerSizeClassName="small"
                bodyContent={
                    <p className="noti_confirm_copy">
                        Are you sure you want to permanently delete{" "}
                        <strong>&ldquo;{deletingNoti?.title}&rdquo;</strong>? This action cannot
                        be undone.
                    </p>
                }
                footerButtons={
                    <>
                        <CustomButton
                            btnTitle="Cancel"
                            btnStyle="btn_white_outline"
                            btnSize="size_sm"
                            btnClick={() => setDeletingNoti(null)}
                        />
                        <CustomButton
                            btnTitle="Yes, Delete"
                            btnStyle="btn_danger_filled"
                            btnSize="size_sm"
                            btnClick={handleConfirmDelete}
                        />
                    </>
                }
            />

            {/* ================= CLEAR ALL READ CONFIRMATION MODAL ================= */}
            <CustomModal
                isOpen={isClearReadModalOpen}
                onClose={() => setIsClearReadModalOpen(false)}
                title="Clear All Read Notifications?"
                headerSizeClassName="small"
                bodyContent={
                    <p className="noti_confirm_copy">
                        Are you sure you want to remove all <strong>{readCount}</strong> read
                        notification(s)? Unread alerts will remain untouched.
                    </p>
                }
                footerButtons={
                    <>
                        <CustomButton
                            btnTitle="Cancel"
                            btnStyle="btn_white_outline"
                            btnSize="size_sm"
                            btnClick={() => setIsClearReadModalOpen(false)}
                        />
                        <CustomButton
                            btnTitle="Yes, Clear Read"
                            btnStyle="btn_danger_filled"
                            btnSize="size_sm"
                            btnClick={handleConfirmClearRead}
                        />
                    </>
                }
            />

            {/* ================= LIVE POP-UP HIGHLIGHT BANNER ================= */}
            <AnimatePresence>
                {livePopupNoti && (
                    <motion.div
                        className="noti_live_popup_card"
                        role="alert"
                        initial={{ opacity: 0, y: 30, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.96 }}
                        transition={{ duration: 0.28, ease: EASE }}
                    >
                        <div className="popup_accent_bar" />
                        <div className="popup_inner">
                            <div className="popup_icon_wrap">
                                <FaBell />
                            </div>
                            <div className="popup_text_col">
                                <div className="popup_head_row">
                                    <span className="popup_kicker">
                                        New {livePopupNoti.type} Alert
                                    </span>
                                    <button
                                        type="button"
                                        className="popup_close_btn"
                                        onClick={() => setLivePopupNoti(null)}
                                        aria-label="Dismiss notification"
                                    >
                                        <FaTimes />
                                    </button>
                                </div>
                                <strong>{livePopupNoti.title}</strong>
                                <p>{livePopupNoti.message}</p>
                                <div className="popup_action_row">
                                    <button
                                        type="button"
                                        className="popup_link_btn"
                                        onClick={() => handleOpenNotification(livePopupNoti)}
                                    >
                                        View Details <FaArrowRight />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}