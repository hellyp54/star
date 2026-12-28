// src\components\pages\AdminPanel\QuotesManagement\index.jsx
import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { toast } from "react-toastify";
import {
    FaPlus,
    FaTrashAlt,
    FaEye,
    FaDownload,
    FaExternalLinkAlt,
    FaFilePdf,
    FaFileCode,
    FaImage,
    FaPalette,
    FaMapMarkerAlt
} from "react-icons/fa";
import ReusableCRUD from "../../../CustomCompos/ReusableCRUD";
import CustomModal from "../../../CustomCompos/CustomModal";
import CustomButton from "../../../CustomCompos/CustomButton";
import ImageUploadCompo from "../../../CustomCompos/ImageUploadCompo";
import { formatDDMMYYYY } from "../../../CustomCompos/CustomDatePicker";
import { getImageUrl } from "../../../../api/auth";
import "./quotesManagement.scss";

const QUOTE_STATUS_OPTIONS = [
    { label: "New Request", value: "New Request" },
    { label: "Pricing Prepared", value: "Pricing Prepared" },
    { label: "Quote Sent", value: "Quote Sent" },
    { label: "Approved", value: "Approved" },
    { label: "Converted to Order", value: "Converted to Order" },
    { label: "Declined", value: "Declined" },
    { label: "Expired", value: "Expired" }
];

const QUOTE_SOURCE_OPTIONS = [
    { label: "Cart Email Quote", value: "Cart Email Quote" },
    { label: "Product Page Quote", value: "Product Page Quote" },
    { label: "Direct Phone / Email", value: "Direct Phone / Email" },
    { label: "Admin Created", value: "Admin Created" }
];

const ASSIGNED_REP_OPTIONS = [
    { label: "Sales Team (Brisbane)", value: "Sales Team (Brisbane)" },
    { label: "Sarah Mitchell", value: "Sarah Mitchell" },
    { label: "Liam O'Connor", value: "Liam O'Connor" },
    { label: "Enterprise Desk", value: "Enterprise Desk" }
];

const formatCurrency = (val) =>
    Number(val || 0).toLocaleString("en-AU", {
        style: "currency",
        currency: "AUD",
        minimumFractionDigits: 2
    });

const getQuoteStatusBadge = (status) => {
    const s = String(status || "").toLowerCase();
    if (s === "new request") return "sp_badge sp_badge_navy";
    if (s === "pricing prepared") return "sp_badge sp_badge_gold";
    if (s === "quote sent") return "sp_badge sp_badge_blue";
    if (s === "approved" || s === "converted to order") return "sp_badge sp_badge_green";
    if (s === "declined" || s === "expired") return "sp_badge sp_badge_red";
    return "sp_badge sp_badge_gray";
};

const getArtworkFileInfo = (artwork) => {
    if (!artwork) return null;
    const name = artwork.name || String(artwork.url || "").split("/").pop() || "quote-artwork";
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

const computeQuoteTotals = (quoteData) => {
    const items = Array.isArray(quoteData.items) ? quoteData.items : [];
    const totalUnits = items.reduce((sum, i) => sum + (Number(i.qty) || 0), 0);
    const itemsSubTotal = items.reduce(
        (sum, i) => sum + (Number(i.qty) || 0) * (Number(i.unitPrice) || 0),
        0
    );
    const setupFeesTotal = items.reduce((sum, i) => sum + (Number(i.setupFee) || 0), 0);
    const discountAmount = Math.max(0, Number(quoteData.discountAmount || 0));
    const shippingEstimate = Math.max(0, Number(quoteData.shippingEstimate || 0));
    const preTax = Math.max(0, itemsSubTotal + setupFeesTotal - discountAmount + shippingEstimate);
    const gstAmount = preTax * 0.1;
    const grandTotal = preTax + gstAmount;

    return {
        totalUnits,
        itemsSubTotal,
        setupFeesTotal,
        discountAmount,
        shippingEstimate,
        gstAmount,
        grandTotal,
        searchItemsText: items
            .map((i) => `${i.sku || ""} ${i.productName || ""} ${i.colour || ""} ${i.decoration || ""}`)
            .join(" ")
    };
};

const hydrateQuoteRecord = (raw) => ({
    ...raw,
    artworkFiles: Array.isArray(raw.artworkFiles) ? raw.artworkFiles : [],
    ...computeQuoteTotals(raw)
});

const INITIAL_QUOTES = [
    {
        id: "QT-2026-501",
        customerName: "Rachel Donovan",
        companyName: "Suncorp Events QLD",
        customerEmail: "rachel.donovan@suncorpevents.com.au",
        customerPhone: "0419 332 804",
        source: "Cart Email Quote",
        status: "New Request",
        requestDate: "23/12/2026",
        deliveryDeadline: "25/01/2027",
        quoteValidUntil: "06/01/2027",
        deliveryPostcode: "4000 (Brisbane QLD)",
        assignedTo: "Sales Team (Brisbane)",
        convertedOrderId: "",
        discountAmount: 150,
        shippingEstimate: 35,
        items: [
            {
                productName: "Aeronaut Backpack 25",
                sku: "BG401AE",
                qty: 200,
                colour: "Black",
                decoration: "Embroidery (Front Panel)",
                unitPrice: 41.5,
                setupFee: 55
            },
            {
                productName: "Summit Vacuum Insulated Bottle 750ml",
                sku: "DR501SM",
                qty: 200,
                colour: "Navy",
                decoration: "Rotary Laser Engraving",
                unitPrice: 17.6,
                setupFee: 55
            }
        ],
        artworkFiles: [
            {
                name: "suncorp-summit-logo.png",
                url: "https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=800&q=85"
            }
        ],
        customerNotes: "Need consolidated delivery to Brisbane Convention Centre dock before 25 Jan.",
        quoteTerms: "Quote valid for 14 days. 50% deposit required upon artwork proof approval. Prices exclude GST until summary.",
        adminNotes: "Check stock availability for 200x BG401AE before sending formal PDF.",
        sendQuoteEmail: false
    },
    {
        id: "QT-2026-500",
        customerName: "Nathan Wallace",
        companyName: "Pacific Logistics Pty Ltd",
        customerEmail: "nwallace@pacificlogistics.com.au",
        customerPhone: "0427 908 112",
        source: "Product Page Quote",
        status: "Quote Sent",
        requestDate: "20/12/2026",
        deliveryDeadline: "18/01/2027",
        quoteValidUntil: "03/01/2027",
        deliveryPostcode: "2000 (Sydney NSW)",
        assignedTo: "Sarah Mitchell",
        convertedOrderId: "",
        discountAmount: 200,
        shippingEstimate: 28,
        items: [
            {
                productName: "Academy Womens Short Sleeve Polo",
                sku: "P510LS",
                qty: 300,
                colour: "Corporate Navy",
                decoration: "Embroidery (Left Chest)",
                unitPrice: 24.5,
                setupFee: 55
            }
        ],
        artworkFiles: [
            {
                name: "pacific-logistics-vector.ai",
                url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=85"
            }
        ],
        customerNotes: "Mixed sizing S–3XL; exact size breakdown will follow quote sign-off.",
        quoteTerms: "Standard 7–10 business days production from proof approval. Net 14 corporate terms available.",
        adminNotes: "Formal quote emailed on 21/12/2026 with 300+ tier discount applied.",
        sendQuoteEmail: true
    },
    {
        id: "QT-2026-498",
        customerName: "Priya Nair",
        companyName: "Melbourne Tech Summit",
        customerEmail: "priya@melbtechsummit.org.au",
        customerPhone: "0404 612 390",
        source: "Direct Phone / Email",
        status: "Approved",
        requestDate: "16/12/2026",
        deliveryDeadline: "12/01/2027",
        quoteValidUntil: "30/12/2026",
        deliveryPostcode: "3000 (Melbourne VIC)",
        assignedTo: "Enterprise Desk",
        convertedOrderId: "",
        discountAmount: 300,
        shippingEstimate: 30,
        items: [
            {
                productName: "Brushed Fleece Corporate Hoodie",
                sku: "H301FL",
                qty: 120,
                colour: "Charcoal",
                decoration: "Screen Print (Back + Left Chest)",
                unitPrice: 36.8,
                setupFee: 95
            }
        ],
        artworkFiles: [],
        customerNotes: "Client approved pricing by email; awaiting final PO number to raise order.",
        quoteTerms: "100% Product Quality Guarantee. Express Melbourne courier included in estimate.",
        adminNotes: "Ready to convert to wholesale order once PO arrives.",
        sendQuoteEmail: true
    },
    {
        id: "QT-2026-495",
        customerName: "Benji Kowalski",
        companyName: "Gold Coast Surf Club",
        customerEmail: "benji@gcsurfclub.com.au",
        customerPhone: "0411 774 520",
        source: "Admin Created",
        status: "Converted to Order",
        requestDate: "09/12/2026",
        deliveryDeadline: "22/12/2026",
        quoteValidUntil: "23/12/2026",
        deliveryPostcode: "4217 (Surfers Paradise QLD)",
        assignedTo: "Liam O'Connor",
        convertedOrderId: "SP-2026-8402",
        discountAmount: 100,
        shippingEstimate: 25,
        items: [
            {
                productName: "Heavyweight Event Promotional Tee",
                sku: "T204HV",
                qty: 250,
                colour: "White",
                decoration: "Screen Print (Front Full)",
                unitPrice: 13.2,
                setupFee: 55
            }
        ],
        artworkFiles: [],
        customerNotes: "Annual club carnival tees.",
        quoteTerms: "Paid in full prior to dispatch.",
        adminNotes: "Converted to Order #SP-2026-8402.",
        sendQuoteEmail: true
    }
];

export default function QuotesManagement() {
    const { globalSearch = "" } = useOutletContext() || {};
    const [quotes, setQuotes] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [previewArtwork, setPreviewArtwork] = useState(null);
    const [isDownloading, setIsDownloading] = useState(false);

    // ================= GET ALL QUOTE REQUESTS =================
    const fetchQuotes = async () => {
        setIsLoading(true);
        try {
            /**
             * REPLACE WITH YOUR GET API CALL:
             * const { data } = await apiToken.get("/admin/quotes");
             * setQuotes((data.payload || []).map(hydrateQuoteRecord));
             */
            console.log("[QUOTES GET] Fetching all wholesale quote requests...");
            setQuotes(INITIAL_QUOTES.map(hydrateQuoteRecord));
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchQuotes();
    }, []);

    // ================= DOWNLOAD CUSTOMER ARTWORK =================
    const handleDownloadArtwork = async (artInfo) => {
        if (!artInfo?.url) {
            toast.warning("Artwork URL is not available for download.");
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
            link.download = artInfo.name || "quote-artwork";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(blobUrl);

            toast.success(`Downloading "${artInfo.name}"...`);
        } catch {
            const link = document.createElement("a");
            link.href = artInfo.url;
            link.download = artInfo.name || "quote-artwork";
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } finally {
            setIsDownloading(false);
        }
    };

    // ================= ADD QUOTE REQUEST (POST) =================
    const handleAddQuote = async (formValues) => {
        const cleanItems = (formValues.items || [])
            .filter((i) => i.productName?.trim())
            .map((i) => ({
                productName: i.productName.trim(),
                sku: (i.sku || "").trim().toUpperCase(),
                qty: Number(i.qty || 0),
                colour: (i.colour || "").trim(),
                decoration: (i.decoration || "Plain Stock (Unbranded)").trim(),
                unitPrice: Number(i.unitPrice || 0),
                setupFee: Number(i.setupFee || 0)
            }));

        const totals = computeQuoteTotals({
            ...formValues,
            items: cleanItems
        });

        const addPayload = {
            customerName: formValues.customerName,
            companyName: formValues.companyName,
            customerEmail: formValues.customerEmail,
            customerPhone: formValues.customerPhone,
            source: formValues.source,
            status: formValues.status,
            requestDate: formValues.requestDate,
            deliveryDeadline: formValues.deliveryDeadline,
            quoteValidUntil: formValues.quoteValidUntil,
            deliveryPostcode: formValues.deliveryPostcode,
            assignedTo: formValues.assignedTo,
            convertedOrderId: formValues.convertedOrderId || "",
            discountAmount: Number(formValues.discountAmount || 0),
            shippingEstimate: Number(formValues.shippingEstimate || 0),
            items: cleanItems,
            artworkFiles: formValues.artworkFiles || [],
            customerNotes: formValues.customerNotes || "",
            quoteTerms: formValues.quoteTerms || "",
            adminNotes: formValues.adminNotes || "",
            sendQuoteEmail: Boolean(formValues.sendQuoteEmail),
            grandTotal: totals.grandTotal
        };

        console.log("[QUOTES ADD PAYLOAD (POST)]:", addPayload);

        /**
         * REPLACE WITH YOUR POST API CALL:
         * const { data } = await apiToken.post("/admin/quotes", addPayload);
         */
        const created = hydrateQuoteRecord({
            ...addPayload,
            id: `QT-2026-${Math.floor(510 + Math.random() * 480)}`
        });

        setQuotes((prev) => [created, ...prev]);
        toast.success(
            addPayload.sendQuoteEmail
                ? `Quote #${created.id} created & emailed to ${created.customerEmail}!`
                : `Quote #${created.id} created successfully!`
        );
    };

    // ================= EDIT QUOTE REQUEST (CHANGED FIELDS ONLY) =================
    const handleEditQuote = async (quoteId, changedPayload, fullNormalized) => {
        const sanitizedChanged = { ...changedPayload };

        if (Array.isArray(sanitizedChanged.items)) {
            sanitizedChanged.items = sanitizedChanged.items
                .filter((i) => i.productName?.trim())
                .map((i) => ({
                    productName: i.productName.trim(),
                    sku: (i.sku || "").trim().toUpperCase(),
                    qty: Number(i.qty || 0),
                    colour: (i.colour || "").trim(),
                    decoration: (i.decoration || "Plain Stock (Unbranded)").trim(),
                    unitPrice: Number(i.unitPrice || 0),
                    setupFee: Number(i.setupFee || 0)
                }));
        }

        const editPayload = {
            id: quoteId,
            ...sanitizedChanged,
            sendQuoteEmail: Boolean(fullNormalized?.sendQuoteEmail)
        };

        console.log("[QUOTES EDIT PAYLOAD (Changed Fields Only)]:", editPayload);

        /**
         * REPLACE WITH YOUR PATCH/PUT API CALL:
         * await apiToken.patch(`/admin/quotes/${quoteId}`, editPayload);
         */
        setQuotes((prev) =>
            prev.map((item) =>
                item.id === quoteId
                    ? hydrateQuoteRecord({ ...item, ...sanitizedChanged })
                    : item
            )
        );

        if (fullNormalized?.sendQuoteEmail && changedPayload.status === "Quote Sent") {
            toast.success(`Quote #${quoteId} emailed to customer & updated!`);
        } else {
            toast.success(`Quote #${quoteId} updated successfully!`);
        }
    };

    // ================= DELETE QUOTE REQUEST =================
    const handleDeleteQuote = async (quoteItem) => {
        const deletePayload = { id: quoteItem.id, customerEmail: quoteItem.customerEmail };
        console.log("[QUOTES DELETE PAYLOAD]:", deletePayload);

        /**
         * REPLACE WITH YOUR DELETE API CALL:
         * await apiToken.delete(`/admin/quotes/${quoteItem.id}`);
         */
        setQuotes((prev) => prev.filter((item) => item.id !== quoteItem.id));
        toast.info(`Quote #${quoteItem.id} deleted.`);
    };

    // ================= TABLE COLUMNS (minWidth >= 150px for Horizontal Scroll) =================
    const columns = [
        {
            key: "id",
            label: "Quote # & Date",
            minWidth: 165,
            render: (val, item) => (
                <div className="qt_stack_cell">
                    <span className="sp_badge sp_badge_code">#{val}</span>
                    <span className="qt_sub_meta">{item.requestDate}</span>
                </div>
            )
        },
        {
            key: "customerName",
            label: "Client & Company",
            minWidth: 215,
            render: (_, item) => (
                <div className="qt_stack_cell">
                    <strong className="qt_primary_txt">{item.customerName}</strong>
                    <span className="qt_sub_meta">{item.companyName || item.customerEmail}</span>
                </div>
            )
        },
        {
            key: "items",
            label: "Requested Products & Qty",
            minWidth: 265,
            render: (val, item) => {
                const list = Array.isArray(val) ? val : [];
                const first = list[0];
                if (!first) return "—";
                return (
                    <div className="qt_stack_cell">
                        <strong className="qt_primary_txt">
                            {first.productName}
                            {list.length > 1 && (
                                <span className="qt_more_tag"> +{list.length - 1} more</span>
                            )}
                        </strong>
                        <span className="qt_sub_meta">
                            {first.sku ? `${first.sku} • ` : ""}
                            {first.decoration} &bull; <strong>{item.totalUnits} pcs</strong>
                        </span>
                    </div>
                );
            }
        },
        {
            key: "grandTotal",
            label: "Quoted Total (Incl. GST)",
            minWidth: 175,
            render: (val, item) => (
                <div className="qt_stack_cell">
                    <strong className="qt_total_val">{formatCurrency(val)}</strong>
                    <span className="qt_sub_meta">
                        {item.items?.length || 0} {item.items?.length === 1 ? "line" : "lines"}
                    </span>
                </div>
            )
        },
        {
            key: "deliveryDeadline",
            label: "Deadline & Valid Until",
            minWidth: 185,
            render: (val, item) => (
                <div className="qt_stack_cell">
                    <strong className="qt_date_txt">Due: {val || "Flexible"}</strong>
                    <span className="qt_sub_meta">
                        Valid: {item.quoteValidUntil || "14 days"}
                    </span>
                </div>
            )
        },
        {
            key: "source",
            label: "Source",
            minWidth: 165,
            render: (val) => <span className="sp_badge sp_badge_outline_navy">{val}</span>
        },
        {
            key: "status",
            label: "Status",
            minWidth: 165,
            render: (val) => <span className={getQuoteStatusBadge(val)}>{val}</span>
        }
    ];

    // ================= 3-COLUMN ADD / EDIT FORM FIELDS =================
    const formFields = [
        {
            name: "customerName",
            label: "Client Full Name",
            type: "text",
            required: "Client name is required.",
            placeholder: "e.g. Rachel Donovan",
            validation: {
                minLength: { value: 2, message: "Minimum 2 characters required." }
            }
        },
        {
            name: "companyName",
            label: "Company / Organisation",
            type: "text",
            placeholder: "e.g. Suncorp Events QLD"
        },
        {
            name: "customerEmail",
            label: "Business Email",
            type: "email",
            required: "Business email is required.",
            placeholder: "client@company.com.au",
            validation: {
                pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Enter a valid email address."
                }
            }
        },
        {
            name: "customerPhone",
            label: "Phone Number",
            type: "tel",
            placeholder: "e.g. 0419 332 804"
        },
        {
            name: "source",
            label: "Quote Source",
            type: "select",
            required: "Quote source is required.",
            defaultValue: "Admin Created",
            options: QUOTE_SOURCE_OPTIONS
        },
        {
            name: "status",
            label: "Quote Status",
            type: "select",
            required: "Quote status is required.",
            defaultValue: "New Request",
            options: QUOTE_STATUS_OPTIONS
        },
        {
            name: "requestDate",
            label: "Request Date",
            type: "date",
            required: "Request date is required.",
            defaultValue: formatDDMMYYYY(new Date()),
            placeholder: "dd/mm/yyyy"
        },
        {
            name: "deliveryDeadline",
            label: "Target Delivery Deadline",
            type: "date",
            placeholder: "dd/mm/yyyy",
            minDateField: "requestDate"
        },
        {
            name: "quoteValidUntil",
            label: "Quote Valid Until",
            type: "date",
            placeholder: "dd/mm/yyyy",
            minDateField: "requestDate"
        },
        {
            name: "deliveryPostcode",
            label: "Delivery Suburb / Postcode",
            type: "text",
            placeholder: "e.g. 4000 (Brisbane QLD)"
        },
        {
            name: "assignedTo",
            label: "Assigned Sales Rep",
            type: "select",
            required: "Please assign a sales handler.",
            defaultValue: "Sales Team (Brisbane)",
            options: ASSIGNED_REP_OPTIONS
        },
        {
            name: "convertedOrderId",
            label: "Converted Order ID (Optional)",
            type: "text",
            uppercase: true,
            placeholder: "e.g. SP-2026-8415"
        },
        {
            name: "discountAmount",
            label: "Wholesale Discount (AUD)",
            type: "number",
            step: "0.01",
            min: 0,
            defaultValue: 0,
            placeholder: "e.g. 150"
        },
        {
            name: "shippingEstimate",
            label: "Estimated Freight (AUD)",
            type: "number",
            step: "0.01",
            min: 0,
            defaultValue: 25,
            placeholder: "e.g. 25"
        },
        {
            name: "items",
            label: "Requested Products & Quoted Line-Item Pricing",
            type: "custom",
            required: "Add at least one requested product.",
            defaultValue: [
                {
                    productName: "",
                    sku: "",
                    qty: 50,
                    colour: "",
                    decoration: "Embroidery (Left Chest)",
                    unitPrice: "",
                    setupFee: 55
                }
            ],
            colSpan: "full",
            customValidate: (val) => {
                if (!Array.isArray(val) || val.length === 0) {
                    return "Add at least one product line item to this quote.";
                }
                const invalid = val.some(
                    (row) =>
                        !row.productName?.trim() ||
                        !row.qty ||
                        Number(row.qty) <= 0 ||
                        Number(row.unitPrice) < 0 ||
                        Number(row.setupFee) < 0
                );
                return invalid
                    ? "Each line item requires a Product Name, Qty (> 0), and valid non-negative pricing."
                    : true;
            },
            render: ({ value, onChange, values }) => {
                const rows = Array.isArray(value) ? value : [];
                const updateRow = (idx, key, nextVal) => {
                    onChange(rows.map((r, i) => (i === idx ? { ...r, [key]: nextVal } : r)));
                };
                const addRow = () =>
                    onChange([
                        ...rows,
                        {
                            productName: "",
                            sku: "",
                            qty: 50,
                            colour: "",
                            decoration: "Screen Print",
                            unitPrice: "",
                            setupFee: 55
                        }
                    ]);
                const removeRow = (idx) => onChange(rows.filter((_, i) => i !== idx));

                const liveTotals = computeQuoteTotals({
                    items: rows,
                    discountAmount: values?.discountAmount,
                    shippingEstimate: values?.shippingEstimate
                });

                return (
                    <div className="qt_repeater_box">
                        {rows.map((row, idx) => (
                            <div key={idx} className="qt_repeater_card">
                                <div className="qt_repeater_card_head">
                                    <span className="qt_line_badge">Line Item #{idx + 1}</span>
                                    <button
                                        type="button"
                                        className="repeater_del_btn"
                                        onClick={() => removeRow(idx)}
                                        disabled={rows.length <= 1}
                                        aria-label={`Remove line item ${idx + 1}`}
                                    >
                                        <FaTrashAlt />
                                        <span>Remove</span>
                                    </button>
                                </div>

                                <div className="qt_repeater_row">
                                    <div className="rep_input_col col_prod">
                                        <span className="rep_field_lbl">Product Name *</span>
                                        <input
                                            type="text"
                                            placeholder="e.g. Aeronaut Backpack 25"
                                            value={row.productName}
                                            onChange={(e) =>
                                                updateRow(idx, "productName", e.target.value)
                                            }
                                        />
                                    </div>
                                    <div className="rep_input_col">
                                        <span className="rep_field_lbl">SKU Code</span>
                                        <input
                                            type="text"
                                            placeholder="e.g. BG401AE"
                                            value={row.sku || ""}
                                            onChange={(e) => updateRow(idx, "sku", e.target.value)}
                                        />
                                    </div>
                                    <div className="rep_input_col">
                                        <span className="rep_field_lbl">Quantity *</span>
                                        <input
                                            type="number"
                                            min="1"
                                            placeholder="e.g. 200"
                                            value={row.qty}
                                            onChange={(e) => updateRow(idx, "qty", e.target.value)}
                                        />
                                    </div>
                                    <div className="rep_input_col">
                                        <span className="rep_field_lbl">Colour</span>
                                        <input
                                            type="text"
                                            placeholder="e.g. Navy"
                                            value={row.colour || ""}
                                            onChange={(e) =>
                                                updateRow(idx, "colour", e.target.value)
                                            }
                                        />
                                    </div>
                                    <div className="rep_input_col">
                                        <span className="rep_field_lbl">Branding / Decoration</span>
                                        <input
                                            type="text"
                                            placeholder="e.g. Embroidery (Left Chest)"
                                            value={row.decoration || ""}
                                            onChange={(e) =>
                                                updateRow(idx, "decoration", e.target.value)
                                            }
                                        />
                                    </div>
                                    <div className="rep_input_col">
                                        <span className="rep_field_lbl">
                                            Quoted Unit Price (AUD)
                                        </span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            placeholder="e.g. 24.50"
                                            value={row.unitPrice}
                                            onChange={(e) =>
                                                updateRow(idx, "unitPrice", e.target.value)
                                            }
                                        />
                                    </div>
                                    <div className="rep_input_col">
                                        <span className="rep_field_lbl">Setup Fee (AUD)</span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            placeholder="e.g. 55.00"
                                            value={row.setupFee}
                                            onChange={(e) =>
                                                updateRow(idx, "setupFee", e.target.value)
                                            }
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}

                        <div className="qt_repeater_footer">
                            <button type="button" className="repeater_add_btn" onClick={addRow}>
                                <FaPlus /> Add Product Line
                            </button>

                            <div className="qt_live_estimate">
                                <span>
                                    Total Units: <strong>{liveTotals.totalUnits}</strong>
                                </span>
                                <span>
                                    Est. Total (Incl. 10% GST):{" "}
                                    <strong>{formatCurrency(liveTotals.grandTotal)}</strong>
                                </span>
                            </div>
                        </div>
                    </div>
                );
            }
        },
        {
            name: "artworkFiles",
            label: "Customer Artwork / Logo Files (Optional PDF / Vector / Image)",
            type: "custom",
            defaultValue: [],
            colSpan: "full",
            render: ({ value, onChange }) => (
                <ImageUploadCompo
                    isMultipleUpload={true}
                    imgType="quote-artwork"
                    acceptPdf={true}
                    acceptVector={true}
                    useAuthToken={false}
                    value={Array.isArray(value) ? value : []}
                    onChange={(files) => onChange(files)}
                    helperLabel="Upload client logo or brief (.ai, .eps, .pdf, .png)"
                />
            )
        },
        {
            name: "customerNotes",
            label: "Client Requirements & Delivery Notes",
            type: "textarea",
            rows: 3,
            placeholder: "Event date, split delivery instructions, or branding brief...",
            colSpan: "full"
        },
        {
            name: "quoteTerms",
            label: "Formal Quote Terms & Conditions (Shown to Client)",
            type: "textarea",
            rows: 2,
            defaultValue:
                "Quote valid for 14 days. Production begins upon written artwork proof approval.",
            placeholder: "Payment terms, artwork proof policy, validity notes...",
            colSpan: "full"
        },
        {
            name: "adminNotes",
            label: "Internal Sales Notes (Private)",
            type: "textarea",
            rows: 2,
            placeholder: "Supplier stock check, margin notes, or follow-up reminders...",
            colSpan: "full"
        },
        {
            name: "sendQuoteEmail",
            label: "Send / re-send formal quote summary to client via email",
            type: "checkbox",
            defaultValue: false,
            colSpan: "full"
        }
    ];

    // ================= COMPLETE 3-COLUMN VIEW MODAL =================
    const viewFields = [
        {
            key: "id",
            label: "Quote ID",
            render: (val) => <span className="sp_badge sp_badge_code">#{val}</span>
        },
        {
            key: "status",
            label: "Quote Status",
            render: (val) => <span className={getQuoteStatusBadge(val)}>{val}</span>
        },
        {
            key: "source",
            label: "Quote Source",
            render: (val) => <span className="sp_badge sp_badge_outline_navy">{val}</span>
        },
        {
            key: "customerName",
            label: "Client & Organisation",
            render: (val, item) => (
                <div className="qt_view_stack">
                    <span>{val}</span>
                    {item.companyName && <small className="qt_view_sub">{item.companyName}</small>}
                </div>
            )
        },
        {
            key: "customerEmail",
            label: "Business Email",
            render: (val) => (
                <a href={`mailto:${val}`} className="qt_contact_link">
                    {val}
                </a>
            )
        },
        {
            key: "customerPhone",
            label: "Phone",
            render: (val) =>
                val ? (
                    <a href={`tel:${val}`} className="qt_contact_link">
                        {val}
                    </a>
                ) : (
                    "—"
                )
        },
        { key: "requestDate", label: "Request Date" },
        {
            key: "deliveryDeadline",
            label: "Target Delivery Deadline",
            render: (val) => val || "Flexible"
        },
        {
            key: "quoteValidUntil",
            label: "Quote Valid Until",
            render: (val) => val || "14 days from issue"
        },
        {
            key: "deliveryPostcode",
            label: "Delivery Location",
            render: (val) =>
                val ? (
                    <span className="qt_address_line">
                        <FaMapMarkerAlt /> {val}
                    </span>
                ) : (
                    "—"
                )
        },
        { key: "assignedTo", label: "Assigned Sales Rep" },
        {
            key: "convertedOrderId",
            label: "Converted Order Ref",
            render: (val) =>
                val ? (
                    <span className="sp_badge sp_badge_green">Order #{val}</span>
                ) : (
                    <span className="qt_muted_txt">Not converted yet</span>
                )
        },
        {
            key: "items",
            label: "Requested Products & Quoted Line-Item Pricing",
            colSpan: "full",
            render: (val) => {
                const list = Array.isArray(val) ? val : [];
                return (
                    <div className="qt_view_items_list">
                        {list.map((prod, idx) => {
                            const lineTotal =
                                Number(prod.qty || 0) * Number(prod.unitPrice || 0) +
                                Number(prod.setupFee || 0);
                            return (
                                <div key={`${prod.sku}-${idx}`} className="qt_view_item_card">
                                    <div className="qt_item_left">
                                        <div className="qt_item_head">
                                            <strong>{prod.productName}</strong>
                                            {prod.sku && (
                                                <span className="sp_badge sp_badge_code">
                                                    SKU: {prod.sku}
                                                </span>
                                            )}
                                        </div>
                                        <div className="qt_item_meta">
                                            <span>
                                                Qty: <strong>{prod.qty} pcs</strong>
                                            </span>
                                            {prod.colour && (
                                                <span>
                                                    Colour: <strong>{prod.colour}</strong>
                                                </span>
                                            )}
                                            <span className="qt_dec_pill">
                                                <FaPalette /> {prod.decoration || "Plain Stock"}
                                                {Number(prod.setupFee) > 0 && (
                                                    <em>
                                                        {" "}
                                                        (+{formatCurrency(prod.setupFee)} setup)
                                                    </em>
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="qt_item_price">
                                        <span>Unit: {formatCurrency(prod.unitPrice)}</span>
                                        <strong>{formatCurrency(lineTotal)}</strong>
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
            label: "Quote Financial Breakdown",
            colSpan: "full",
            render: (_, item) => (
                <div className="qt_financial_box">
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
                            <span>Wholesale Discount</span>
                            <strong>-{formatCurrency(item.discountAmount)}</strong>
                        </div>
                    )}
                    <div className="fin_row">
                        <span>Estimated Freight / Shipping</span>
                        <strong>{formatCurrency(item.shippingEstimate)}</strong>
                    </div>
                    <div className="fin_row">
                        <span>GST (10%)</span>
                        <strong>{formatCurrency(item.gstAmount)}</strong>
                    </div>
                    <div className="fin_row is_grand">
                        <span>Quoted Grand Total (AUD)</span>
                        <strong>{formatCurrency(item.grandTotal)}</strong>
                    </div>
                </div>
            )
        },
        {
            key: "artworkFiles",
            label: "Client Artwork Attachments",
            colSpan: "full",
            render: (val, quote) => {
                const files = Array.isArray(val) ? val : [];
                if (files.length === 0) {
                    return <span className="qt_muted_txt">No artwork files uploaded yet.</span>;
                }
                return (
                    <div className="qt_art_list">
                        {files.map((file, idx) => {
                            const artInfo = getArtworkFileInfo(file);
                            return (
                                <div key={idx} className="qt_art_bar">
                                    <div className="qt_art_info">
                                        {artInfo.isImage && artInfo.url ? (
                                            <img
                                                src={artInfo.url}
                                                alt={artInfo.name}
                                                className="qt_art_thumb"
                                            />
                                        ) : (
                                            <span className="qt_art_ico_box">
                                                {renderArtworkIcon(artInfo)}
                                            </span>
                                        )}
                                        <span className="qt_art_name">{artInfo.name}</span>
                                        <span className="sp_badge sp_badge_blue">
                                            {artInfo.ext}
                                        </span>
                                    </div>
                                    <div className="qt_art_actions">
                                        <button
                                            type="button"
                                            className="qt_art_btn preview_btn"
                                            onClick={() =>
                                                setPreviewArtwork({
                                                    ...artInfo,
                                                    quoteId: quote.id,
                                                    customerName: quote.customerName
                                                })
                                            }
                                        >
                                            <FaEye />
                                            <span>Preview</span>
                                        </button>
                                        <button
                                            type="button"
                                            className="qt_art_btn download_btn"
                                            disabled={isDownloading}
                                            onClick={() => handleDownloadArtwork(artInfo)}
                                        >
                                            <FaDownload />
                                            <span>Download</span>
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                );
            }
        },
        {
            key: "customerNotes",
            label: "Client Requirements & Delivery Notes",
            colSpan: "full",
            render: (val) =>
                val ? (
                    <p className="qt_note_para">{val}</p>
                ) : (
                    <span className="qt_muted_txt">No client notes provided.</span>
                )
        },
        {
            key: "quoteTerms",
            label: "Quote Terms & Conditions",
            colSpan: "full",
            render: (val) =>
                val ? (
                    <p className="qt_note_para">{val}</p>
                ) : (
                    <span className="qt_muted_txt">Standard Star Promotions wholesale terms.</span>
                )
        },
        {
            key: "adminNotes",
            label: "Internal Sales Notes",
            colSpan: "full",
            render: (val) =>
                val ? (
                    <p className="qt_note_para">{val}</p>
                ) : (
                    <span className="qt_muted_txt">No internal sales notes recorded.</span>
                )
        }
    ];

    return (
        <div className="quotes_management_page">
            <ReusableCRUD
                entityName="Quote Request"
                entityPlural="Quote Requests"
                subtitle="Create, price, review, and manage wholesale B2B quote requests, line-item estimates, artwork briefs, and order conversions."
                items={quotes}
                isLoading={isLoading}
                columns={columns}
                formFields={formFields}
                viewFields={viewFields}
                formCols={3}
                viewCols={3}
                showSrNo={true}
                allowAdd={true}
                allowEdit={true}
                allowView={true}
                allowDelete={true}
                statusFilterOptions={[
                    "All",
                    "New Request",
                    "Pricing Prepared",
                    "Quote Sent",
                    "Approved",
                    "Converted to Order",
                    "Declined",
                    "Expired"
                ]}
                statusKey="status"
                searchKeys={[
                    "id",
                    "customerName",
                    "companyName",
                    "customerEmail",
                    "source",
                    "assignedTo",
                    "deliveryPostcode",
                    "searchItemsText"
                ]}
                externalSearch={globalSearch}
                getItemLabel={(item) =>
                    item ? `#${item.id} (${item.customerName})` : "Quote Request"
                }
                onAdd={handleAddQuote}
                onEdit={handleEditQuote}
                onDelete={handleDeleteQuote}
            />

            {/* ================= ARTWORK PREVIEW & DOWNLOAD MODAL ================= */}
            <CustomModal
                isOpen={Boolean(previewArtwork)}
                onClose={() => setPreviewArtwork(null)}
                title={
                    previewArtwork
                        ? `Quote Artwork Preview — ${previewArtwork.name}`
                        : "Artwork Preview"
                }
                headerSizeClassName="medium"
                bodyContent={
                    previewArtwork && (
                        <div className="qt_art_preview_modal">
                            <div className="art_preview_meta_bar">
                                <span className="sp_badge sp_badge_code">
                                    Quote #{previewArtwork.quoteId}
                                </span>
                                <span className="sp_badge sp_badge_blue">
                                    {previewArtwork.ext}
                                </span>
                                <span className="art_preview_client_txt">
                                    Client: {previewArtwork.customerName}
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
                                        directly in the browser. Download the file below to inspect
                                        it in Adobe Illustrator or your design tool.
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
                                className="qt_open_tab_link"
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