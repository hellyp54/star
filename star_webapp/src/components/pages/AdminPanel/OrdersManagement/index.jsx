// src\components\pages\AdminPanel\OrdersManagement\index.jsx
import React, { useState, useEffect, useCallback } from "react";
import { useOutletContext } from "react-router-dom";
import { toast } from "react-toastify";
import {
    FaFilePdf,
    FaFileCode,
    FaImage,
    FaTruck,
    FaPalette,
    FaMapMarkerAlt,
    FaEye,
    FaDownload,
    FaExternalLinkAlt
} from "react-icons/fa";
import ReusableCRUD from "../../../CustomCompos/ReusableCRUD";
import CustomModal from "../../../CustomCompos/CustomModal";
import CustomButton from "../../../CustomCompos/CustomButton";
import { formatDDMMYYYY } from "../../../CustomCompos/CustomDatePicker";
import { orderApi } from "../../../../api/orders";
import { getImageUrl } from "../../../../api/auth";
import "./ordersManagement.scss";

const ORDER_STATUS_OPTIONS = [
    { label: "Pending", value: "Pending" },
    { label: "Proof Pending", value: "Proof Pending" },
    { label: "In Production", value: "In Production" },
    { label: "Shipped", value: "Shipped" },
    { label: "Out for Delivery", value: "Out for Delivery" },
    { label: "Delivered", value: "Delivered" },
    { label: "Cancelled", value: "Cancelled" }
];

const PAYMENT_STATUS_OPTIONS = [
    { label: "Paid", value: "Paid" },
    { label: "Pending", value: "Pending" },
    { label: "Invoice Net 30", value: "Invoice Net 30" },
    { label: "Refunded", value: "Refunded" }
];

const ARTWORK_STATUS_OPTIONS = [
    { label: "Not Required", value: "Not Required" },
    { label: "Awaiting Artwork", value: "Awaiting Artwork" },
    { label: "Proof Sent", value: "Proof Sent" },
    { label: "Approved", value: "Approved" }
];

const COURIER_OPTIONS = [
    { label: "Not Assigned", value: "" },
    { label: "StarTrack Express", value: "StarTrack Express" },
    { label: "Australia Post Express", value: "Australia Post Express" },
    { label: "TNT / FedEx Australia", value: "TNT / FedEx Australia" },
    { label: "Toll Priority", value: "Toll Priority" },
    { label: "CouriersPlease", value: "CouriersPlease" },
    { label: "Brisbane Warehouse Pickup", value: "Brisbane Warehouse Pickup" }
];

const DELIVERY_TRACKING_REQUIRED_STATUSES = [
    "Shipped",
    "Out for Delivery",
    "Delivered"
];

const formatCurrency = (val) =>
    Number(val || 0).toLocaleString("en-AU", {
        style: "currency",
        currency: "AUD",
        minimumFractionDigits: 2
    });

const getOrderStatusBadge = (status) => {
    const s = String(status || "").toLowerCase();
    if (s === "pending") return "sp_badge sp_badge_navy";
    if (s === "proof pending") return "sp_badge sp_badge_gold";
    if (s === "in production") return "sp_badge sp_badge_blue";
    if (s === "shipped" || s === "out for delivery") return "sp_badge sp_badge_outline_navy";
    if (s === "delivered") return "sp_badge sp_badge_green";
    if (s === "cancelled") return "sp_badge sp_badge_red";
    return "sp_badge sp_badge_gray";
};

const getPaymentBadge = (status) => {
    const s = String(status || "").toLowerCase();
    if (s === "paid") return "sp_badge sp_badge_green";
    if (s === "pending") return "sp_badge sp_badge_gold";
    if (s === "invoice net 30") return "sp_badge sp_badge_blue";
    if (s === "refunded") return "sp_badge sp_badge_red";
    return "sp_badge sp_badge_gray";
};

const getArtworkBadge = (status) => {
    const s = String(status || "").toLowerCase();
    if (s === "approved") return "sp_badge sp_badge_green";
    if (s === "proof sent") return "sp_badge sp_badge_blue";
    if (s === "awaiting artwork") return "sp_badge sp_badge_gold";
    return "sp_badge sp_badge_gray";
};

const getArtworkFileInfo = (artwork) => {
    if (!artwork) return null;
    const name = artwork.name || String(artwork.url || "").split("/").pop() || "artwork-file";
    const ext = name.includes(".") ? name.split(".").pop().toLowerCase() : "";
    const resolvedUrl = artwork.url
        ? /^https?:\/\//i.test(artwork.url) || artwork.url.startsWith("data:")
            ? artwork.url
            : getImageUrl(artwork.url)
        : "";

    return {
        name,
        ext: ext.toUpperCase() || "FILE",
        url: resolvedUrl,
        isImage: ["png", "jpg", "jpeg", "webp", "gif", "svg"].includes(ext),
        isPdf: ext === "pdf",
        isVector: ["ai", "eps", "cdr"].includes(ext)
    };
};

const renderArtworkIcon = (artInfo) => {
    if (artInfo?.isPdf) return <FaFilePdf className="art_ic_pdf" />;
    if (artInfo?.isVector) return <FaFileCode className="art_ic_vec" />;
    return <FaImage className="art_ic_img" />;
};

const INITIAL_ORDERS = [
    {
        id: "SP-2026-8415",
        orderDate: "22/12/2026",
        customerName: "Daniel Brooks",
        customerEmail: "daniel.brooks@brisbaneevents.com.au",
        customerPhone: "0412 884 210",
        companyName: "Brisbane Corporate Events",
        shippingAddress: "Level 12, 180 Ann Street, Brisbane City QLD 4000, Australia",
        billingAddress: "Level 12, 180 Ann Street, Brisbane City QLD 4000, Australia",
        items: [
            {
                sku: "P510LS",
                name: "Academy Womens Short Sleeve Polo",
                image: "https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?auto=format&fit=crop&w=400&q=80",
                colour: "Navy",
                colourHex: "#0B1F3A",
                sizeBreakdown: [
                    { size: "S", qty: 30 },
                    { size: "M", qty: 60 },
                    { size: "L", qty: 40 },
                    { size: "XL", qty: 20 }
                ],
                totalQty: 150,
                decoration: "Embroidery (Left Chest)",
                setupFee: 55.0,
                unitPrice: 26.78,
                lineTotal: 4072.0,
                artwork: {
                    name: "bce-crest-2026.png",
                    url: "https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=800&q=85"
                }
            }
        ],
        totalUnits: 150,
        itemsSubTotal: 4017.0,
        setupFeesTotal: 55.0,
        discountCode: "STAR10",
        discountAmount: 250.0,
        shippingCost: 28.0,
        taxAmount: 385.0,
        grandTotal: 4235.0,
        paymentMethod: "Stripe Corporate Card (•••• 4242)",
        paymentStatus: "Paid",
        transactionId: "TXN-AU-992841",
        artworkStatus: "Proof Sent",
        status: "Proof Pending",
        courierName: "",
        trackingNumber: "",
        dispatchedDate: "",
        estimatedDeliveryDate: "05/01/2027",
        customerNotes: "Event starts 10 Jan. Please email digital stitch proof before production.",
        adminNotes: "Stitch proof emailed on 23/12/2026; awaiting client sign-off.",
        notifyCustomer: true
    },
    {
        id: "SP-2026-8412",
        orderDate: "20/12/2026",
        customerName: "Chloe Turner",
        customerEmail: "cturner@harbourhealth.org.au",
        customerPhone: "0438 119 405",
        companyName: "Harbour Health Group",
        shippingAddress: "45 Miller Street, North Sydney NSW 2060, Australia",
        billingAddress: "PO Box 412, North Sydney NSW 2059, Australia",
        items: [
            {
                sku: "H301FL",
                name: "Brushed Fleece Corporate Hoodie",
                image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=400&q=80",
                colour: "Charcoal",
                colourHex: "#1e293b",
                sizeBreakdown: [
                    { size: "XS", qty: 10 },
                    { size: "S", qty: 15 },
                    { size: "M", qty: 25 }
                ],
                totalQty: 50,
                decoration: "Embroidery (Left Chest)",
                setupFee: 55.0,
                unitPrice: 39.3,
                lineTotal: 2020.0,
                artwork: {
                    name: "harbour-health-logo.eps",
                    url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=85"
                }
            },
            {
                sku: "DR501SM",
                name: "Summit Vacuum Insulated Bottle 750ml",
                image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=400&q=80",
                colour: "Matte Black",
                colourHex: "#000000",
                sizeBreakdown: [{ size: "Qty", qty: 50 }],
                totalQty: 50,
                decoration: "Rotary Laser Engraving",
                setupFee: 55.0,
                unitPrice: 19.0,
                lineTotal: 1005.0,
                artwork: {
                    name: "harbour-health-vertical.png",
                    url: "https://images.unsplash.com/photo-1618005198919-d3d4b5a92ead?auto=format&fit=crop&w=800&q=85"
                }
            }
        ],
        totalUnits: 100,
        itemsSubTotal: 2915.0,
        setupFeesTotal: 110.0,
        discountCode: "SAVE50",
        discountAmount: 50.0,
        shippingCost: 25.0,
        taxAmount: 300.0,
        grandTotal: 3300.0,
        paymentMethod: "Corporate Account (PO #HH-7741)",
        paymentStatus: "Invoice Net 30",
        transactionId: "INV-2026-4410",
        artworkStatus: "Approved",
        status: "In Production",
        courierName: "StarTrack Express",
        trackingNumber: "",
        dispatchedDate: "",
        estimatedDeliveryDate: "02/01/2027",
        customerNotes: "Pack hoodies sorted by size in labelled cartons.",
        adminNotes: "Embroidery completed; bottles currently in laser engraving queue.",
        notifyCustomer: true
    },
    {
        id: "SP-2026-8409",
        orderDate: "16/12/2026",
        customerName: "Mark Patel",
        customerEmail: "mark@apexbuild.com.au",
        customerPhone: "0409 772 931",
        companyName: "Apex Constructions",
        shippingAddress: "Unit 4, 88 Lorimer Street, Docklands VIC 3008, Australia",
        billingAddress: "Unit 4, 88 Lorimer Street, Docklands VIC 3008, Australia",
        items: [
            {
                sku: "DR501SM",
                name: "Summit Vacuum Insulated Bottle 750ml",
                image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=400&q=80",
                colour: "Navy",
                colourHex: "#0B1F3A",
                sizeBreakdown: [{ size: "Qty", qty: 200 }],
                totalQty: 200,
                decoration: "Rotary Laser Engraving",
                setupFee: 55.0,
                unitPrice: 17.6,
                lineTotal: 3575.0,
                artwork: {
                    name: "apex-monogram.png",
                    url: "https://images.unsplash.com/photo-1634942537034-2531766767d1?auto=format&fit=crop&w=800&q=85"
                }
            }
        ],
        totalUnits: 200,
        itemsSubTotal: 3520.0,
        setupFeesTotal: 55.0,
        discountCode: "",
        discountAmount: 0,
        shippingCost: 25.0,
        taxAmount: 360.0,
        grandTotal: 3960.0,
        paymentMethod: "EFT / Bank Transfer",
        paymentStatus: "Paid",
        transactionId: "EFT-881204",
        artworkStatus: "Approved",
        status: "Shipped",
        courierName: "StarTrack Express",
        trackingNumber: "STX-99482716AU",
        dispatchedDate: "21/12/2026",
        estimatedDeliveryDate: "26/12/2026",
        customerNotes: "Deliver to loading dock B between 8 AM and 3 PM.",
        adminNotes: "Dispatched in 4 cartons via StarTrack Express.",
        notifyCustomer: true
    },
    {
        id: "SP-2026-8402",
        orderDate: "10/12/2026",
        customerName: "Hannah Reid",
        customerEmail: "hannah.reid@griffithclubs.edu.au",
        customerPhone: "0421 550 882",
        companyName: "Griffith University Clubs",
        shippingAddress: "Parklands Drive, Southport QLD 4215, Australia",
        billingAddress: "Parklands Drive, Southport QLD 4215, Australia",
        items: [
            {
                sku: "BG401AE",
                name: "Aeronaut Backpack 25",
                image: "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=400&q=80",
                colour: "Black",
                colourHex: "#0f172a",
                sizeBreakdown: [{ size: "Qty", qty: 100 }],
                totalQty: 100,
                decoration: "Digital Transfer",
                setupFee: 55.0,
                unitPrice: 44.5,
                lineTotal: 4505.0,
                artwork: {
                    name: "griffith-clubs-crest.ai",
                    url: "https://images.unsplash.com/photo-1626785774625-ddcddc3445e9?auto=format&fit=crop&w=800&q=85"
                }
            }
        ],
        totalUnits: 100,
        itemsSubTotal: 4450.0,
        setupFeesTotal: 55.0,
        discountCode: "STAR10",
        discountAmount: 250.0,
        shippingCost: 28.0,
        taxAmount: 428.3,
        grandTotal: 4711.3,
        paymentMethod: "Stripe Corporate Card (•••• 8819)",
        paymentStatus: "Paid",
        transactionId: "TXN-AU-981102",
        artworkStatus: "Approved",
        status: "Delivered",
        courierName: "Australia Post Express",
        trackingNumber: "APX-77410293AU",
        dispatchedDate: "15/12/2026",
        estimatedDeliveryDate: "17/12/2026",
        customerNotes: "Leave with Student Union reception.",
        adminNotes: "Signed & delivered on 17/12/2026 at 11:14 AM.",
        notifyCustomer: true
    },
    {
        id: "SP-2026-8398",
        orderDate: "08/12/2026",
        customerName: "Oliver Grant",
        customerEmail: "oliver@coastalbrew.com.au",
        customerPhone: "0417 203 994",
        companyName: "Coastal Brew Co.",
        shippingAddress: "14 Surfside Road, Byron Bay NSW 2481, Australia",
        billingAddress: "14 Surfside Road, Byron Bay NSW 2481, Australia",
        items: [
            {
                sku: "T204HV",
                name: "Heavyweight Event Promotional Tee",
                image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=400&q=80",
                colour: "Midnight",
                colourHex: "#0f172a",
                sizeBreakdown: [
                    { size: "M", qty: 25 },
                    { size: "L", qty: 25 }
                ],
                totalQty: 50,
                decoration: "Plain Stock (Unbranded)",
                setupFee: 0,
                unitPrice: 12.4,
                lineTotal: 620.0,
                artwork: null
            }
        ],
        totalUnits: 50,
        itemsSubTotal: 620.0,
        setupFeesTotal: 0,
        discountCode: "",
        discountAmount: 0,
        shippingCost: 25.0,
        taxAmount: 64.5,
        grandTotal: 709.5,
        paymentMethod: "Stripe Corporate Card (•••• 1094)",
        paymentStatus: "Paid",
        transactionId: "TXN-AU-974450",
        artworkStatus: "Not Required",
        status: "Out for Delivery",
        courierName: "CouriersPlease",
        trackingNumber: "CP-44019283AU",
        dispatchedDate: "22/12/2026",
        estimatedDeliveryDate: "24/12/2026",
        customerNotes: "Plain stock needed urgently for weekend festival.",
        adminNotes: "Driver out for delivery today.",
        notifyCustomer: true
    }
];

const getOrderImageUrl = (image) => {
    const path = Array.isArray(image) ? image[0] : image;

    if (!path || typeof path !== "string") return "";

    if (/^https?:\/\//i.test(path) || path.startsWith("data:")) {
        return path;
    }

    const backendOrigin = new URL(
        import.meta.env.VITE_API_BASE_URL
    ).origin;

    return `${backendOrigin}/${path.replace(/^\/+/, "")}`;
};

export default function OrdersManagement() {
    const { globalSearch = "" } = useOutletContext() || {};
    const [orders, setOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [previewArtwork, setPreviewArtwork] = useState(null);
    const [isDownloading, setIsDownloading] = useState(false);

    // ================= GET ALL ORDERS =================
    const fetchOrders = useCallback(async (search = "", signal) => {
        setIsLoading(true);

        try {
            const { data } = await orderApi.getAll({
                search,
                page: 1,
                limit: 100,
                sortBy: "createdAt",
                sortOrder: "DESC"
            });

            if (signal?.aborted) return;

            setOrders(
                (data.payload || []).map((order) => ({
                    ...order,
                    searchItemsText: (order.items || [])
                        .map((item) =>
                            `${item.sku || ""} ${item.name || ""} ${item.colour || ""}`
                        )
                        .join(" ")
                }))
            );
        } catch (error) {
            if (!signal?.aborted) {
                toast.error(error.response?.data?.message || "Failed to load orders");
            }
        } finally {
            if (!signal?.aborted) setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        const timer = setTimeout(() => {
            fetchOrders(globalSearch, controller.signal);
        }, 300);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [globalSearch, fetchOrders]);

    // ================= DOWNLOAD CUSTOMER ARTWORK =================
    const handleDownloadArtwork = async (artInfo) => {
        if (!artInfo?.url) {
            toast.warning("Artwork file URL is not available for download yet.");
            return;
        }

        setIsDownloading(true);
        try {
            const response = await fetch(artInfo.url, { mode: "cors" });
            if (!response.ok) throw new Error("Direct fetch failed");
            const blob = await response.blob();
            const blobUrl = window.URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = blobUrl;
            link.download = artInfo.name || "customer-artwork";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(blobUrl);

            toast.success(`Downloading "${artInfo.name}"...`);
        } catch {
            // Fallback if S3/CDN blocks CORS fetch
            const link = document.createElement("a");
            link.href = artInfo.url;
            link.download = artInfo.name || "customer-artwork";
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } finally {
            setIsDownloading(false);
        }
    };

    // ================= UPDATE ORDER & DELIVERY STATUS (CHANGED FIELDS ONLY) =================
    const toApiDate = (value) => {
        if (!value) return null;

            const match = String(value).match(
                /^(\d{2})\/(\d{2})\/(\d{4})$/
        );

        return match
            ? `${match[3]}-${match[2]}-${match[1]}`
            : value;
    };

    const handleCreateOrder = async (formData) => {
        try {
            await orderApi.create({
                customerName: formData.customerName,
                customerEmail: formData.customerEmail,
                customerPhone: formData.customerPhone,
                companyName: formData.companyName,
                shippingAddress: formData.shippingAddress,
                billingAddress: formData.billingAddress,
                items: formData.items.map((item) => ({
                    sku: item.sku || "",
                    name: item.name,
                    totalQty: Number(item.totalQty),
                    unitPrice: Number(item.unitPrice),
                    setupFee: Number(item.setupFee || 0),
                    colour: item.colour || "",
                    decoration: item.decoration || ""
                })),
                discountAmount: Number(formData.discountAmount || 0),
                shippingCost: Number(formData.shippingCost || 0),
                artworkStatus: formData.artworkStatus || "Not Required",
                customerNotes: formData.customerNotes || "",
                adminNotes: formData.adminNotes || "",
                items: formData.items.map((item) => ({
                sku: item.sku || "",
                name: item.name,
                image: item.image || "",
                totalQty: Number(item.totalQty),
                unitPrice: Number(item.unitPrice),
                setupFee: Number(item.setupFee || 0),
                colour: item.colour || "",
                decoration: item.decoration || ""
})),
            });

            toast.success("Order created successfully");
            await fetchOrders(globalSearch);
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to create order"
            );
            throw error;
        }
    };

    const handleUpdateOrder = async (orderId, changedPayload) => {
        const allowedFields = [
            "status",
            "artworkStatus",
            "courierName",
            "trackingNumber",
            "dispatchedDate",
            "estimatedDeliveryDate",
            "adminNotes"
        ];

        const payload = Object.fromEntries(
            Object.entries(changedPayload).filter(
                ([key]) => allowedFields.includes(key)
            )
        );

        for (const key of ["dispatchedDate", "estimatedDeliveryDate"]) {
            if (key in payload) {
                payload[key] = toApiDate(payload[key]);
            }
        }

        if (!Object.keys(payload).length) {
            toast.warning("No supported order fields changed");
            throw new Error("No supported fields changed");
        }

        try {
            const { data } = await orderApi.update(orderId, payload);

            setOrders((previous) =>
                previous.map((order) =>
                    order.id === orderId
                        ? { ...order, ...data.payload }
                        : order
                )
            );

            toast.success("Order updated successfully");
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to update order"
            );
            throw error;
        }
    };

    const handleDeleteOrder = async (order) => {
        try {
            await orderApi.remove(order.id);

            setOrders((previous) =>
                previous.filter((item) => item.id !== order.id)
            );

            toast.success("Order deleted successfully");
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to delete order"
            );
            throw error;
        }
    };

    // ================= TABLE COLUMNS =================
    const columns = [
        {
            key: "id",
            label: "Order & Date",
            minWidth: 165,
            render: (val, item) => (
                <div className="ord_id_cell">
                    <span className="sp_badge sp_badge_code">#{item.orderNumber || val}</span>
                    <span className="ord_sub_meta">{item.orderDate}</span>
                </div>
            )
        },
        {
            key: "customerName",
            label: "Customer",
            minWidth: 215,
            render: (_, item) => (
                <div className="ord_customer_cell">
                    <strong className="ord_primary_txt">{item.customerName}</strong>
                    <span className="ord_sub_meta">{item.companyName || item.customerEmail}</span>
                </div>
            )
        },
        {
            key: "items",
            label: "Items (Colour, Size & Qty)",
            minWidth: 270,
            render: (val, item) => {
                const list = Array.isArray(val) ? val : [];
                const first = list[0];
                if (!first) return "—";
                const sizeText = (first.sizeBreakdown || [])
                    .map((s) => `${s.size}:${s.qty}`)
                    .join(", ");

                return (
                    <div className="ord_items_cell">
                        {first.image && (
                            <img
                                src={getOrderImageUrl(first.image)}
                                alt={first.name || "Product"}
                                className="crud_img_table_sm"
                                loading="lazy"
                            />
                        )}
                        <div className="ord_items_meta">
                            <strong className="ord_primary_txt">
                                {first.name}
                                {list.length > 1 && (
                                    <span className="ord_more_count">
                                        {" "}
                                        +{list.length - 1} more
                                    </span>
                                )}
                            </strong>
                            <span className="ord_item_specs_line">
                                <i
                                    className="ord_swatch_dot"
                                    style={{ backgroundColor: first.colourHex }}
                                />
                                {first.colour} &bull; {sizeText} &bull;{" "}
                                <strong>{item.totalUnits} pcs</strong>
                            </span>
                        </div>
                    </div>
                );
            }
        },
        {
            key: "grandTotal",
            label: "Total & Payment",
            minWidth: 170,
            render: (val, item) => (
                <div className="ord_total_cell">
                    <strong className="ord_price_val">{formatCurrency(val)}</strong>
                    <span className={getPaymentBadge(item.paymentStatus)}>
                        {item.paymentStatus}
                    </span>
                </div>
            )
        },
        {
            key: "artworkStatus",
            label: "Artwork Proof",
            minWidth: 155,
            render: (val) => <span className={getArtworkBadge(val)}>{val}</span>
        },
        {
            key: "courierName",
            label: "Delivery & Tracking",
            minWidth: 190,
            render: (val, item) => (
                <div className="ord_delivery_cell">
                    <strong className="ord_courier_txt">{val || "Not Assigned"}</strong>
                    <span className="ord_sub_meta">
                        {item.trackingNumber
                            ? item.trackingNumber
                            : item.estimatedDeliveryDate
                                ? `ETA: ${item.estimatedDeliveryDate}`
                                : "Awaiting dispatch"}
                    </span>
                </div>
            )
        },
        {
            key: "status",
            label: "Order Status",
            minWidth: 155,
            render: (val) => <span className={getOrderStatusBadge(val)}>{val}</span>
        }
    ];

    // ================= UPDATE MODAL FIELDS =================
    const formFields = [
        {
            name: "id",
            label: "Order ID",
            type: "text",
            disabled: true
        },
        {
            name: "customerName",
            label: "Customer",
            type: "text",
            disabled: true
        },
        {
            name: "orderDate",
            label: "Order Date",
            type: "date",
            disabled: true
        },
        {
            name: "grandTotal",
            label: "Grand Total (AUD)",
            type: "number",
            disabled: true
        },
        {
            name: "status",
            label: "Order / Delivery Status",
            type: "select",
            required: "Order status is required.",
            options: ORDER_STATUS_OPTIONS
        },
        {
            name: "paymentStatus",
            label: "Payment Status",
            type: "select",
            required: "Payment status is required.",
            options: PAYMENT_STATUS_OPTIONS
        },
        {
            name: "artworkStatus",
            label: "Artwork Proof Status",
            type: "select",
            required: "Artwork status is required.",
            options: ARTWORK_STATUS_OPTIONS
        },
        {
            name: "courierName",
            label: "Courier / Delivery Carrier",
            type: "select",
            options: COURIER_OPTIONS,
            customValidate: (val, allValues) => {
                if (
                    DELIVERY_TRACKING_REQUIRED_STATUSES.includes(allValues?.status) &&
                    !String(val || "").trim()
                ) {
                    return `Select a courier before setting status to "${allValues.status}".`;
                }
                return true;
            }
        },
        {
            name: "trackingNumber",
            label: "Courier Tracking Number",
            type: "text",
            uppercase: true,
            placeholder: "e.g. STX-99482716AU",
            hint: 'Required for "Shipped", "Out for Delivery", or "Delivered".',
            customValidate: (val, allValues) => {
                const isPickup = allValues?.courierName === "Brisbane Warehouse Pickup";
                if (
                    DELIVERY_TRACKING_REQUIRED_STATUSES.includes(allValues?.status) &&
                    !isPickup &&
                    !String(val || "").trim()
                ) {
                    return "Enter the courier tracking number for dispatched orders.";
                }
                return true;
            }
        },
        {
            name: "dispatchedDate",
            label: "Dispatched Date",
            type: "date",
            placeholder: "dd/mm/yyyy",
            minDateField: "orderDate"
        },
        {
            name: "estimatedDeliveryDate",
            label: "Estimated Delivery Date (ETA)",
            type: "date",
            placeholder: "dd/mm/yyyy",
            minDateField: "orderDate"
        },
        {
            name: "notifyCustomer",
            label: "Email status & tracking update to customer",
            type: "checkbox",
            defaultValue: true,
            colSpan: "full"
        },
        {
            name: "adminNotes",
            label: "Internal Fulfillment / Dispatch Notes",
            type: "textarea",
            rows: 3,
            placeholder: "Record carton count, artwork approval notes, or courier instructions...",
            colSpan: "full"
        }
    ];

    // ================= COMPLETE 3-COLUMN VIEW MODAL =================
    const viewFields = [
        {
            key: "id",
            label: "Order ID",
            render: (val, item) => (
    <span className="sp_badge sp_badge_code">
        #{item?.orderNumber || val}
    </span>
)
        },
        { key: "orderDate", label: "Order Date" },
        {
            key: "status",
            label: "Order / Delivery Status",
            render: (val) => <span className={getOrderStatusBadge(val)}>{val}</span>
        },
        {
            key: "paymentStatus",
            label: "Payment Status",
            render: (val) => <span className={getPaymentBadge(val)}>{val}</span>
        },
        {
            key: "paymentMethod",
            label: "Payment Method & Ref",
            render: (val, item) => (
                <div className="ord_view_stack">
                    <span>{val}</span>
                    {item.transactionId && (
                        <small className="ord_view_sub">Ref: {item.transactionId}</small>
                    )}
                </div>
            )
        },
        {
            key: "artworkStatus",
            label: "Artwork Proof Status",
            render: (val) => <span className={getArtworkBadge(val)}>{val}</span>
        },
        {
            key: "customerName",
            label: "Customer & Organisation",
            render: (val, item) => (
                <div className="ord_view_stack">
                    <span>{val}</span>
                    {item.companyName && (
                        <small className="ord_view_sub">{item.companyName}</small>
                    )}
                </div>
            )
        },
        {
            key: "customerEmail",
            label: "Customer Email",
            render: (val) => (
                <a href={`mailto:${val}`} className="ord_contact_link">
                    {val}
                </a>
            )
        },
        {
            key: "customerPhone",
            label: "Customer Phone",
            render: (val) =>
                val ? (
                    <a href={`tel:${val}`} className="ord_contact_link">
                        {val}
                    </a>
                ) : (
                    "—"
                )
        },
        {
            key: "shippingAddress",
            label: "Shipping / Delivery Address",
            colSpan: 2,
            render: (val) => (
                <span className="ord_address_line">
                    <FaMapMarkerAlt /> {val}
                </span>
            )
        },
        {
            key: "billingAddress",
            label: "Billing Address",
            colSpan: 1
        },
        {
            key: "items",
            label: "Ordered Products, Colour, Size Breakdown & Artwork",
            colSpan: "full",
            render: (val, order) => {
                const list = Array.isArray(val) ? val : [];
                return (
                    <div className="ord_view_items_list">
                        {list.map((prod, idx) => {
                            const artInfo = getArtworkFileInfo(prod.artwork);
                            return (
                                <div key={`${prod.sku}-${idx}`} className="ord_view_item_card">
                                    {prod.image && (
                                        <img
                                            src={getOrderImageUrl(prod.image)}
                                            alt={prod.name || "Product"}
                                            className="crud_img_table_md"
                                            loading="lazy"
                                        />
                                    )}

                                    <div className="ord_item_details_col">
                                        <div className="ord_item_head">
                                            <strong>{prod.name}</strong>
                                            <span className="sp_badge sp_badge_code">
                                                SKU: {prod.sku}
                                            </span>
                                        </div>

                                        <div className="ord_item_meta_chips">
                                            <span className="ord_meta_pill">
                                                <i
                                                    className="ord_swatch_dot"
                                                    style={{ backgroundColor: prod.colourHex }}
                                                />
                                                Colour: <strong>{prod.colour}</strong>
                                            </span>

                                            <span className="ord_meta_pill">
                                                <FaPalette /> Branding:{" "}
                                                <strong>{prod.decoration}</strong>
                                                {prod.setupFee > 0 && (
                                                    <em>
                                                        {" "}
                                                        (+{formatCurrency(prod.setupFee)} setup)
                                                    </em>
                                                )}
                                            </span>

                                            <span className="ord_meta_pill">
                                                Total Qty: <strong>{prod.totalQty} pcs</strong>
                                            </span>
                                        </div>

                                        {Array.isArray(prod.sizeBreakdown) &&
                                            prod.sizeBreakdown.length > 0 && (
                                                <div className="ord_sizes_row">
                                                    <span className="sizes_lbl">
                                                        Size Breakdown:
                                                    </span>
                                                    {prod.sizeBreakdown.map((sz) => (
                                                        <span
                                                            key={sz.size}
                                                            className="sp_badge sp_badge_outline_navy"
                                                        >
                                                            {sz.size}: {sz.qty}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}

                                        {/* Artwork Preview & Download Strip */}
                                        <div className="ord_artwork_strip">
                                            {artInfo ? (
                                                <div className="ord_art_bar">
                                                    <div className="ord_art_attached">
                                                        {artInfo.isImage && artInfo.url ? (
                                                            <img
                                                                src={artInfo.url}
                                                                alt={artInfo.name}
                                                                className="ord_art_mini_thumb"
                                                            />
                                                        ) : (
                                                            <span className="ord_art_ico_box">
                                                                {renderArtworkIcon(artInfo)}
                                                            </span>
                                                        )}

                                                        <div className="ord_art_file_txt">
                                                            <span className="ord_art_name">
                                                                {artInfo.name}
                                                            </span>
                                                            <span className="sp_badge sp_badge_blue">
                                                                {artInfo.ext}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <div className="ord_art_actions">
                                                        <button
                                                            type="button"
                                                            className="ord_art_btn preview_btn"
                                                            onClick={() =>
                                                                setPreviewArtwork({
                                                                    ...artInfo,
                                                                    orderId: order.id,
                                                                    sku: prod.sku,
                                                                    productName: prod.name,
                                                                    decoration: prod.decoration
                                                                })
                                                            }
                                                        >
                                                            <FaEye />
                                                            <span>Preview</span>
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="ord_art_btn download_btn"
                                                            disabled={isDownloading}
                                                            onClick={() =>
                                                                handleDownloadArtwork(artInfo)
                                                            }
                                                        >
                                                            <FaDownload />
                                                            <span>Download</span>
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <span className="ord_art_none">
                                                    No artwork file attached (Plain stock /
                                                    pending)
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="ord_item_price_col">
                                        <span>Unit: {formatCurrency(prod.unitPrice)}</span>
                                        <strong>{formatCurrency(prod.lineTotal)}</strong>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                );
            }
        },
        {
            key: "grandTotal",
            label: "Order Financial Summary",
            colSpan: "full",
            render: (_, item) => (
                <div className="ord_financial_box">
                    <div className="fin_row">
                        <span>Items Sub-Total ({item.totalUnits} units)</span>
                        <strong>{formatCurrency(item.itemsSubTotal)}</strong>
                    </div>
                    {item.setupFeesTotal > 0 && (
                        <div className="fin_row">
                            <span>Branding Setup Fees</span>
                            <strong>{formatCurrency(item.setupFeesTotal)}</strong>
                        </div>
                    )}
                    {item.discountAmount > 0 && (
                        <div className="fin_row is_discount">
                            <span>
                                Discount {item.discountCode ? `(${item.discountCode})` : ""}
                            </span>
                            <strong>-{formatCurrency(item.discountAmount)}</strong>
                        </div>
                    )}
                    <div className="fin_row">
                        <span>Shipping</span>
                        <strong>{formatCurrency(item.shippingCost)}</strong>
                    </div>
                    <div className="fin_row">
                        <span>GST / Tax</span>
                        <strong>{formatCurrency(item.taxAmount)}</strong>
                    </div>
                    <div className="fin_row is_grand">
                        <span>Grand Total (AUD)</span>
                        <strong>{formatCurrency(item.grandTotal)}</strong>
                    </div>
                </div>
            )
        },
        {
            key: "courierName",
            label: "Courier / Carrier",
            render: (val) => (
                <span className="ord_courier_view">
                    <FaTruck /> {val || "Not Assigned"}
                </span>
            )
        },
        {
            key: "trackingNumber",
            label: "Tracking Number",
            render: (val) =>
                val ? (
                    <span className="sp_badge sp_badge_code">{val}</span>
                ) : (
                    <span className="ord_muted_txt">Pending dispatch</span>
                )
        },
        {
            key: "dispatchedDate",
            label: "Dispatched / ETA",
            render: (val, item) => (
                <div className="ord_view_stack">
                    <span>Dispatched: {val || "—"}</span>
                    <small className="ord_view_sub">
                        ETA: {item.estimatedDeliveryDate || "—"}
                    </small>
                </div>
            )
        },
        {
            key: "customerNotes",
            label: "Customer Order Notes",
            colSpan: "full",
            render: (val) =>
                val ? (
                    <p className="ord_note_para">{val}</p>
                ) : (
                    <span className="ord_muted_txt">No customer notes provided.</span>
                )
        },
        {
            key: "adminNotes",
            label: "Internal Fulfillment Notes",
            colSpan: "full",
            render: (val) =>
                val ? (
                    <p className="ord_note_para">{val}</p>
                ) : (
                    <span className="ord_muted_txt">No internal notes recorded.</span>
                )
        }
    ];

    return (
        <div className="orders_management_page">
            <ReusableCRUD
                entityName="Order"
                entityPlural="Orders"
                subtitle="Track incoming wholesale orders, inspect item sizes, colours & artwork files, and update production and delivery status."
                items={orders}
                isLoading={isLoading}
                columns={columns}
                formFields={formFields}
                viewFields={viewFields}
                formCols={2}
                viewCols={3}
                showSrNo={true}
                allowAdd={false}
                allowDelete={false}
                allowView={true}
                allowEdit={true}
                statusFilterOptions={[
                    "All",
                    "Pending",
                    "Proof Pending",
                    "In Production",
                    "Shipped",
                    "Out for Delivery",
                    "Delivered",
                    "Cancelled"
                ]}
                statusKey="status"
                searchKeys={[
                    "id",
                    "customerName",
                    "customerEmail",
                    "companyName",
                    "trackingNumber",
                    "courierName",
                    "paymentStatus",
                    "searchItemsText"
                ]}
                externalSearch={globalSearch}
                getItemLabel={(item) =>
                    item ? `#${item.id} (${item.customerName})` : "Order"
                }
                onAdd={handleCreateOrder}
                onEdit={handleUpdateOrder}
                onDelete={handleDeleteOrder}
            />

            {/* ================= ARTWORK PREVIEW & DOWNLOAD MODAL ================= */}
            <CustomModal
                isOpen={Boolean(previewArtwork)}
                onClose={() => setPreviewArtwork(null)}
                title={
                    previewArtwork
                        ? `Artwork Preview — ${previewArtwork.name}`
                        : "Artwork Preview"
                }
                headerSizeClassName="medium"
                bodyContent={
                    previewArtwork && (
                        <div className="ord_art_preview_modal">
                            <div className="art_preview_meta_bar">
                                <span className="sp_badge sp_badge_code">
                                    Order #{previewArtwork.orderId}
                                </span>
                                <span className="sp_badge sp_badge_outline_navy">
                                    SKU: {previewArtwork.sku}
                                </span>
                                <span className="sp_badge sp_badge_blue">
                                    {previewArtwork.ext}
                                </span>
                                <span className="art_preview_prod_txt">
                                    {previewArtwork.productName} &bull;{" "}
                                    {previewArtwork.decoration}
                                </span>
                            </div>

                            {previewArtwork.isImage && previewArtwork.url ? (
                                <div className="art_preview_canvas">
                                    <img
                                        src={previewArtwork.url}
                                        alt={previewArtwork.name}
                                    />
                                </div>
                            ) : previewArtwork.isPdf && previewArtwork.url ? (
                                <div className="art_preview_pdf_frame">
                                    <iframe
                                        src={previewArtwork.url}
                                        title={previewArtwork.name}
                                    />
                                </div>
                            ) : (
                                <div className="art_preview_vector_box">
                                    <span className="vec_big_icon">
                                        {renderArtworkIcon(previewArtwork)}
                                    </span>
                                    <strong>{previewArtwork.name}</strong>
                                    <p>
                                        Vector files ({previewArtwork.ext}) cannot be rendered
                                        directly in the browser. Download the file below to open
                                        it in Adobe Illustrator or your artwork software.
                                    </p>
                                </div>
                            )}
                        </div>
                    )
                }
                footerButtons={
                    <>
                        {previewArtwork?.url && (
                            <a
                                href={previewArtwork.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="ord_open_tab_link"
                            >
                                <FaExternalLinkAlt />
                                <span>Open in New Tab</span>
                            </a>
                        )}
                        <CustomButton
                            btnTitle="Download Artwork"
                            btnStyle="btn_navy_filled"
                            btnSize="size_sm"
                            icon={<FaDownload />}
                            isLoading={isDownloading}
                            btnClick={() => handleDownloadArtwork(previewArtwork)}
                        />
                        <CustomButton
                            btnTitle="Close"
                            btnStyle="btn_white_outline"
                            btnSize="size_sm"
                            btnClick={() => setPreviewArtwork(null)}
                        />
                    </>
                }
            />
        </div>
    );
};