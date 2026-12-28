// // src\components\pages\AdminPanel\OffersManagement\index.jsx
// import React, { useState, useEffect } from "react";
// import { useOutletContext } from "react-router-dom";
// import { toast } from "react-toastify";
// import ReusableCRUD from "../../../CustomCompos/ReusableCRUD";
// import "./offersManagement.scss";

// const DISCOUNT_TYPE_OPTIONS = [
//     { label: "Percentage (%)", value: "percentage" },
//     { label: "Flat Amount (AUD $)", value: "flat" }
// ];

// const CATEGORY_OPTIONS = [
//     { label: "All Categories", value: "All Categories" },
//     { label: "Bags", value: "Bags" },
//     { label: "Clothing", value: "Clothing" },
//     { label: "Drinkware", value: "Drinkware" },
//     { label: "Headwear", value: "Headwear" },
//     { label: "Exhibitions & Events", value: "Exhibitions & Events" }
// ];

// const OFFER_STATUS_OPTIONS = [
//     { label: "Active", value: "Active" },
//     { label: "Scheduled", value: "Scheduled" },
//     { label: "Inactive", value: "Inactive" }
// ];

// const INITIAL_OFFERS = [
//     {
//         id: "OFF-101",
//         title: "Wholesale Welcome 10%",
//         code: "STAR10",
//         discountType: "percentage",
//         discountValue: 10,
//         minOrderValue: 500,
//         maxDiscount: 250,
//         usageLimit: 500,
//         usedCount: 142,
//         category: "All Categories",
//         startDate: "2026-11-01",
//         endDate: "2027-03-31",
//         status: "Active",
//         description: "10% off wholesale orders over $500 AUD across all promotional ranges."
//     },
//     {
//         id: "OFF-102",
//         title: "Bulk Apparel Flat $50 Off",
//         code: "SAVE50",
//         discountType: "flat",
//         discountValue: 50,
//         minOrderValue: 750,
//         maxDiscount: 50,
//         usageLimit: 200,
//         usedCount: 68,
//         category: "Clothing",
//         startDate: "2026-11-15",
//         endDate: "2026-12-31",
//         status: "Active",
//         description: "Flat $50 AUD instant voucher on corporate polos, tees, and fleece hoodies."
//     },
//     {
//         id: "OFF-103",
//         title: "New Year Conference Bags",
//         code: "BAGS15",
//         discountType: "percentage",
//         discountValue: 15,
//         minOrderValue: 1000,
//         maxDiscount: 400,
//         usageLimit: 100,
//         usedCount: 0,
//         category: "Bags",
//         startDate: "2027-01-01",
//         endDate: "2027-02-28",
//         status: "Scheduled",
//         description: "15% seasonal discount on custom branded backpacks and conference totes."
//     },
//     {
//         id: "OFF-104",
//         title: "Winter Drinkware Clearance",
//         code: "DRINK20",
//         discountType: "percentage",
//         discountValue: 20,
//         minOrderValue: 400,
//         maxDiscount: 200,
//         usageLimit: 150,
//         usedCount: 150,
//         category: "Drinkware",
//         startDate: "2026-06-01",
//         endDate: "2026-08-31",
//         status: "Inactive",
//         description: "Completed winter campaign for insulated bottles and reusable coffee cups."
//     }
// ];

// const formatDiscount = (item) =>
//     item.discountType === "percentage"
//         ? `${item.discountValue}% OFF`
//         : `$${Number(item.discountValue || 0).toFixed(2)} OFF`;

// export default function OffersManagement() {
//     const { globalSearch = "" } = useOutletContext() || {};
//     const [offers, setOffers] = useState([]);
//     const [isLoading, setIsLoading] = useState(true);

//     // ================= GET ALL OFFERS =================
//     const fetchOffers = async () => {
//         setIsLoading(true);
//         try {
//             /**
//              * REPLACE WITH YOUR GET API CALL:
//              * const { data } = await apiToken.get("/admin/offers");
//              * setOffers(data.payload || []);
//              */
//             console.log("[OFFERS GET] Fetching all offers...");
//             setOffers(INITIAL_OFFERS);
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     useEffect(() => {
//         fetchOffers();
//     }, []);

//     // ================= ADD OFFER =================
//     const handleAddOffer = async (formPayload) => {
//         const addPayload = {
//             title: formPayload.title,
//             code: formPayload.code,
//             discountType: formPayload.discountType,
//             discountValue: Number(formPayload.discountValue),
//             minOrderValue: formPayload.minOrderValue === "" ? 0 : Number(formPayload.minOrderValue),
//             maxDiscount: formPayload.maxDiscount === "" ? null : Number(formPayload.maxDiscount),
//             usageLimit: formPayload.usageLimit === "" ? null : Number(formPayload.usageLimit),
//             category: formPayload.category,
//             startDate: formPayload.startDate,
//             endDate: formPayload.endDate,
//             status: formPayload.status,
//             description: formPayload.description
//         };

//         console.log("[OFFERS ADD PAYLOAD]:", addPayload);

//         /**
//          * REPLACE WITH YOUR POST API CALL:
//          * const { data } = await apiToken.post("/admin/offers", addPayload);
//          */
//         const createdOffer = {
//             ...addPayload,
//             id: `OFF-${Math.floor(100 + Math.random() * 900)}`,
//             usedCount: 0
//         };

//         setOffers((prev) => [createdOffer, ...prev]);
//         toast.success(`Offer "${createdOffer.code}" created successfully!`);
//     };

//     // ================= EDIT OFFER (ONLY CHANGED FIELDS) =================
//     const handleEditOffer = async (offerId, changedPayload) => {
//         const editPayload = {
//             id: offerId,
//             ...changedPayload
//         };

//         console.log("[OFFERS EDIT PAYLOAD (Changed Fields Only)]:", editPayload);

//         /**
//          * REPLACE WITH YOUR PATCH/PUT API CALL:
//          * await apiToken.patch(`/admin/offers/${offerId}`, changedPayload);
//          */
//         setOffers((prev) =>
//             prev.map((item) =>
//                 item.id === offerId ? { ...item, ...changedPayload } : item
//             )
//         );
//         toast.success("Offer updated successfully!");
//     };

//     // ================= DELETE OFFER =================
//     const handleDeleteOffer = async (offerItem) => {
//         const deletePayload = { id: offerItem.id, code: offerItem.code };
//         console.log("[OFFERS DELETE PAYLOAD]:", deletePayload);

//         /**
//          * REPLACE WITH YOUR DELETE API CALL:
//          * await apiToken.delete(`/admin/offers/${offerItem.id}`);
//          */
//         setOffers((prev) => prev.filter((item) => item.id !== offerItem.id));
//         toast.info(`Offer "${offerItem.code}" deleted.`);
//     };

//     // Table & Mobile Card Columns
//     const columns = [
//         {
//             key: "title",
//             label: "Offer & Code",
//             render: (_, item) => (
//                 <div className="offer_title_cell">
//                     <strong>{item.title}</strong>
//                     <span className="offer_code_chip">{item.code}</span>
//                 </div>
//             )
//         },
//         {
//             key: "discountValue",
//             label: "Discount",
//             render: (_, item) => (
//                 <span className="offer_discount_badge">{formatDiscount(item)}</span>
//             )
//         },
//         {
//             key: "category",
//             label: "Category"
//         },
//         {
//             key: "minOrderValue",
//             label: "Min. Order",
//             render: (val) => (val ? `$${Number(val).toFixed(2)}` : "No Min.")
//         },
//         {
//             key: "endDate",
//             label: "Validity",
//             render: (_, item) => (
//                 <span className="offer_validity_txt">
//                     {item.startDate} to {item.endDate}
//                 </span>
//             )
//         },
//         {
//             key: "status",
//             label: "Status",
//             render: (val) => (
//                 <span
//                     className={`offer_status_pill status_${String(val || "").toLowerCase()}`}
//                 >
//                     {val}
//                 </span>
//             )
//         }
//     ];

//     // Dynamic Add / Edit Form Fields (react-hook-form)
//     const formFields = [
//         {
//             name: "title",
//             label: "Offer Title",
//             type: "text",
//             required: "Offer title is required.",
//             placeholder: "e.g. Summer Corporate Promo",
//             validation: {
//                 minLength: { value: 3, message: "Minimum 3 characters required." }
//             }
//         },
//         {
//             name: "code",
//             label: "Promo Code",
//             type: "text",
//             required: "Promo code is required.",
//             uppercase: true,
//             placeholder: "e.g. STAR15",
//             hint: "Uppercase letters & numbers only (no spaces)",
//             validation: {
//                 pattern: {
//                     value: /^[A-Za-z0-9_-]{3,20}$/,
//                     message: "Use 3–20 alphanumeric characters with no spaces."
//                 }
//             }
//         },
//         {
//             name: "discountType",
//             label: "Discount Type",
//             type: "select",
//             required: "Discount type is required.",
//             defaultValue: "percentage",
//             options: DISCOUNT_TYPE_OPTIONS
//         },
//         {
//             name: "discountValue",
//             label: "Discount Value",
//             type: "number",
//             step: "0.01",
//             min: 1,
//             required: "Discount value is required.",
//             placeholder: "e.g. 10 or 50",
//             customValidate: (val, allValues) => {
//                 const num = Number(val);
//                 if (Number.isNaN(num) || num <= 0) {
//                     return "Discount value must be greater than 0.";
//                 }
//                 if (allValues.discountType === "percentage" && num > 100) {
//                     return "Percentage discount cannot exceed 100%.";
//                 }
//                 return true;
//             }
//         },
//         {
//             name: "minOrderValue",
//             label: "Min. Order Value (AUD)",
//             type: "number",
//             step: "0.01",
//             min: 0,
//             placeholder: "e.g. 500",
//             validation: {
//                 min: { value: 0, message: "Cannot be negative." }
//             }
//         },
//         {
//             name: "maxDiscount",
//             label: "Max Discount Cap (AUD)",
//             type: "number",
//             step: "0.01",
//             min: 0,
//             placeholder: "Optional cap (e.g. 250)"
//         },
//         {
//             name: "category",
//             label: "Applicable Category",
//             type: "select",
//             required: "Applicable category is required.",
//             defaultValue: "All Categories",
//             options: CATEGORY_OPTIONS
//         },
//         {
//             name: "usageLimit",
//             label: "Usage Limit",
//             type: "number",
//             min: 1,
//             placeholder: "e.g. 200 (leave blank for unlimited)"
//         },
//         {
//             name: "startDate",
//             label: "Start Date",
//             type: "date",
//             required: "Start date is required."
//         },
//         {
//             name: "endDate",
//             label: "Expiry Date",
//             type: "date",
//             required: "Expiry date is required.",
//             customValidate: (val, allValues) => {
//                 if (allValues.startDate && val && val < allValues.startDate) {
//                     return "Expiry date cannot be earlier than start date.";
//                 }
//                 return true;
//             }
//         },
//         {
//             name: "status",
//             label: "Status",
//             type: "select",
//             required: "Status is required.",
//             defaultValue: "Active",
//             options: OFFER_STATUS_OPTIONS,
//             fullWidth: true
//         },
//         {
//             name: "description",
//             label: "Offer Description",
//             type: "textarea",
//             rows: 3,
//             placeholder: "Internal notes or terms shown to customers...",
//             fullWidth: true
//         }
//     ];

//     // View Details Modal Fields
//     const viewFields = [
//         { key: "id", label: "Offer ID" },
//         {
//             key: "status",
//             label: "Status",
//             render: (val) => (
//                 <span
//                     className={`offer_status_pill status_${String(val || "").toLowerCase()}`}
//                 >
//                     {val}
//                 </span>
//             )
//         },
//         { key: "title", label: "Offer Title" },
//         {
//             key: "code",
//             label: "Promo Code",
//             render: (val) => <span className="offer_code_chip">{val}</span>
//         },
//         {
//             key: "discountValue",
//             label: "Discount",
//             render: (_, item) => formatDiscount(item)
//         },
//         { key: "category", label: "Applicable Category" },
//         {
//             key: "minOrderValue",
//             label: "Min. Order Value",
//             render: (val) => (val ? `$${Number(val).toFixed(2)} AUD` : "No Minimum")
//         },
//         {
//             key: "maxDiscount",
//             label: "Max Discount Cap",
//             render: (val) => (val ? `$${Number(val).toFixed(2)} AUD` : "No Cap")
//         },
//         {
//             key: "usageLimit",
//             label: "Redemptions / Limit",
//             render: (val, item) => `${item.usedCount || 0} / ${val || "Unlimited"}`
//         },
//         {
//             key: "startDate",
//             label: "Valid Period",
//             render: (_, item) => `${item.startDate} → ${item.endDate}`
//         },
//         {
//             key: "description",
//             label: "Description",
//             fullWidth: true
//         }
//     ];

//     return (
//         <div className="offers_management_page">
//             <ReusableCRUD
//                 entityName="Offer"
//                 entityPlural="Offers"
//                 subtitle="Create, edit, preview, and manage promotional coupon codes & wholesale discount campaigns."
//                 items={offers}
//                 isLoading={isLoading}
//                 columns={columns}
//                 formFields={formFields}
//                 viewFields={viewFields}
//                 statusFilterOptions={["All", "Active", "Scheduled", "Inactive"]}
//                 statusKey="status"
//                 searchKeys={["id", "title", "code", "category", "description"]}
//                 externalSearch={globalSearch}
//                 getItemLabel={(item) =>
//                     item ? `${item.title} (${item.code})` : "Offer"
//                 }
//                 onAdd={handleAddOffer}
//                 onEdit={handleEditOffer}
//                 onDelete={handleDeleteOffer}
//             />
//         </div>
//     );
// };




// src\components\pages\AdminPanel\OffersManagement\index.jsx
import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { toast } from "react-toastify";
import ReusableCRUD from "../../../CustomCompos/ReusableCRUD";

const DISCOUNT_TYPE_OPTIONS = [
    { label: "Percentage (%)", value: "percentage" },
    { label: "Flat Amount (AUD $)", value: "flat" }
];

const CATEGORY_OPTIONS = [
    { label: "All Categories", value: "All Categories" },
    { label: "Bags", value: "Bags" },
    { label: "Clothing", value: "Clothing" },
    { label: "Drinkware", value: "Drinkware" },
    { label: "Headwear", value: "Headwear" },
    { label: "Exhibitions & Events", value: "Exhibitions & Events" }
];

const OFFER_STATUS_OPTIONS = [
    { label: "Active", value: "Active" },
    { label: "Scheduled", value: "Scheduled" },
    { label: "Inactive", value: "Inactive" }
];

const INITIAL_OFFERS = [
    {
        id: "OFF-101",
        title: "Wholesale Welcome 10%",
        code: "STAR10",
        discountType: "percentage",
        discountValue: 10,
        minOrderValue: 500,
        maxDiscount: 250,
        usageLimit: 500,
        usedCount: 142,
        category: "All Categories",
        startDate: "01/11/2026",
        endDate: "31/03/2027",
        status: "Active",
        description: "10% off wholesale orders over $500 AUD across all promotional ranges."
    },
    {
        id: "OFF-102",
        title: "Bulk Apparel Flat $50 Off",
        code: "SAVE50",
        discountType: "flat",
        discountValue: 50,
        minOrderValue: 750,
        maxDiscount: 50,
        usageLimit: 200,
        usedCount: 68,
        category: "Clothing",
        startDate: "15/11/2026",
        endDate: "31/12/2026",
        status: "Active",
        description: "Flat $50 AUD instant voucher on corporate polos, tees, and fleece hoodies."
    },
    {
        id: "OFF-103",
        title: "New Year Conference Bags",
        code: "BAGS15",
        discountType: "percentage",
        discountValue: 15,
        minOrderValue: 1000,
        maxDiscount: 400,
        usageLimit: 100,
        usedCount: 0,
        category: "Bags",
        startDate: "01/01/2027",
        endDate: "28/02/2027",
        status: "Scheduled",
        description: "15% seasonal discount on custom branded backpacks and conference totes."
    },
    {
        id: "OFF-104",
        title: "Winter Drinkware Clearance",
        code: "DRINK20",
        discountType: "percentage",
        discountValue: 20,
        minOrderValue: 400,
        maxDiscount: 200,
        usageLimit: 150,
        usedCount: 150,
        category: "Drinkware",
        startDate: "01/06/2026",
        endDate: "31/08/2026",
        status: "Inactive",
        description: "Completed winter campaign for insulated bottles and reusable coffee cups."
    }
];

const getStatusBadgeClass = (status) => {
    const s = String(status || "").toLowerCase();
    if (s === "active") return "sp_badge sp_badge_green";
    if (s === "scheduled") return "sp_badge sp_badge_gold";
    if (s === "inactive") return "sp_badge sp_badge_red";
    return "sp_badge sp_badge_gray";
};

const formatDiscount = (item) =>
    item.discountType === "percentage"
        ? `${item.discountValue}% OFF`
        : `$${Number(item.discountValue || 0).toFixed(2)} OFF`;

export default function OffersManagement() {
    const { globalSearch = "" } = useOutletContext() || {};
    const [offers, setOffers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // ================= GET ALL OFFERS =================
    const fetchOffers = async () => {
        setIsLoading(true);
        try {
            console.log("[OFFERS GET] Fetching all offers...");
            setOffers(INITIAL_OFFERS);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchOffers();
    }, []);

    // ================= ADD OFFER =================
    const handleAddOffer = async (formPayload) => {
        const addPayload = {
            title: formPayload.title,
            code: formPayload.code,
            discountType: formPayload.discountType,
            discountValue: Number(formPayload.discountValue),
            minOrderValue: formPayload.minOrderValue === "" ? 0 : Number(formPayload.minOrderValue),
            maxDiscount: formPayload.maxDiscount === "" ? null : Number(formPayload.maxDiscount),
            usageLimit: formPayload.usageLimit === "" ? null : Number(formPayload.usageLimit),
            category: formPayload.category,
            startDate: formPayload.startDate,
            endDate: formPayload.endDate,
            status: formPayload.status,
            description: formPayload.description
        };

        console.log("[OFFERS ADD PAYLOAD]:", addPayload);

        const createdOffer = {
            ...addPayload,
            id: `OFF-${Math.floor(100 + Math.random() * 900)}`,
            usedCount: 0
        };

        setOffers((prev) => [createdOffer, ...prev]);
        toast.success(`Offer "${createdOffer.code}" created successfully!`);
    };

    // ================= EDIT OFFER (ONLY CHANGED FIELDS) =================
    const handleEditOffer = async (offerId, changedPayload) => {
        const editPayload = {
            id: offerId,
            ...changedPayload
        };

        console.log("[OFFERS EDIT PAYLOAD (Changed Fields Only)]:", editPayload);

        setOffers((prev) =>
            prev.map((item) =>
                item.id === offerId ? { ...item, ...changedPayload } : item
            )
        );
        toast.success("Offer updated successfully!");
    };

    // ================= DELETE OFFER =================
    const handleDeleteOffer = async (offerItem) => {
        const deletePayload = { id: offerItem.id, code: offerItem.code };
        console.log("[OFFERS DELETE PAYLOAD]:", deletePayload);

        setOffers((prev) => prev.filter((item) => item.id !== offerItem.id));
        toast.info(`Offer "${offerItem.code}" deleted.`);
    };

    // Table & Mobile Card Columns (Uses Common .sp_badge_* Classes)
    const columns = [
        {
            key: "title",
            label: "Offer & Code",
            render: (_, item) => (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
                    <strong style={{ color: "#0B1F3A" }}>{item.title}</strong>
                    <span className="sp_badge sp_badge_code">{item.code}</span>
                </div>
            )
        },
        {
            key: "discountValue",
            label: "Discount",
            render: (_, item) => (
                <span className="sp_badge sp_badge_gold">{formatDiscount(item)}</span>
            )
        },
        {
            key: "category",
            label: "Category",
            render: (val) => <span className="sp_badge sp_badge_blue">{val}</span>
        },
        {
            key: "minOrderValue",
            label: "Min. Order",
            render: (val) => (val ? `$${Number(val).toFixed(2)}` : "No Min.")
        },
        {
            key: "endDate",
            label: "Validity (dd/mm/yyyy)",
            render: (_, item) => `${item.startDate} – ${item.endDate}`
        },
        {
            key: "status",
            label: "Status",
            render: (val) => <span className={getStatusBadgeClass(val)}>{val}</span>
        }
    ];

    // 3-Column Add / Edit Form Fields with Paired Start/End Date Validation
    const formFields = [
        {
            name: "title",
            label: "Offer Title",
            type: "text",
            required: "Offer title is required.",
            placeholder: "e.g. Summer Corporate Promo",
            colSpan: 2,
            validation: {
                minLength: { value: 3, message: "Minimum 3 characters required." }
            }
        },
        {
            name: "code",
            label: "Promo Code",
            type: "text",
            required: "Promo code is required.",
            uppercase: true,
            placeholder: "e.g. STAR15",
            hint: "Uppercase letters & numbers only",
            validation: {
                pattern: {
                    value: /^[A-Za-z0-9_-]{3,20}$/,
                    message: "Use 3–20 alphanumeric characters with no spaces."
                }
            }
        },
        {
            name: "discountType",
            label: "Discount Type",
            type: "select",
            required: "Discount type is required.",
            defaultValue: "percentage",
            options: DISCOUNT_TYPE_OPTIONS
        },
        {
            name: "discountValue",
            label: "Discount Value",
            type: "number",
            step: "0.01",
            min: 1,
            required: "Discount value is required.",
            placeholder: "e.g. 10 or 50",
            customValidate: (val, allValues) => {
                const num = Number(val);
                if (Number.isNaN(num) || num <= 0) {
                    return "Discount value must be greater than 0.";
                }
                if (allValues.discountType === "percentage" && num > 100) {
                    return "Percentage discount cannot exceed 100%.";
                }
                return true;
            }
        },
        {
            name: "minOrderValue",
            label: "Min. Order (AUD)",
            type: "number",
            step: "0.01",
            min: 0,
            placeholder: "e.g. 500",
            validation: {
                min: { value: 0, message: "Cannot be negative." }
            }
        },
        {
            name: "maxDiscount",
            label: "Max Cap (AUD)",
            type: "number",
            step: "0.01",
            min: 0,
            placeholder: "Optional (e.g. 250)"
        },
        {
            name: "category",
            label: "Applicable Category",
            type: "select",
            required: "Applicable category is required.",
            defaultValue: "All Categories",
            options: CATEGORY_OPTIONS
        },
        {
            name: "usageLimit",
            label: "Usage Limit",
            type: "number",
            min: 1,
            placeholder: "Leave blank for unlimited"
        },
        {
            name: "startDate",
            label: "Start Date",
            type: "date",
            required: "Start date is required.",
            maxDateField: "endDate"
        },
        {
            name: "endDate",
            label: "Expiry Date",
            type: "date",
            required: "Expiry date is required.",
            minDateField: "startDate"
        },
        {
            name: "status",
            label: "Status",
            type: "select",
            required: "Status is required.",
            defaultValue: "Active",
            options: OFFER_STATUS_OPTIONS
        },
        {
            name: "description",
            label: "Offer Description",
            type: "textarea",
            rows: 3,
            placeholder: "Internal notes or terms shown to customers...",
            colSpan: "full"
        }
    ];

    // 3-Column View Details Modal Fields
    const viewFields = [
        { key: "id", label: "Offer ID" },
        {
            key: "code",
            label: "Promo Code",
            render: (val) => <span className="sp_badge sp_badge_code">{val}</span>
        },
        {
            key: "status",
            label: "Status",
            render: (val) => <span className={getStatusBadgeClass(val)}>{val}</span>
        },
        { key: "title", label: "Offer Title", colSpan: 2 },
        {
            key: "discountValue",
            label: "Discount",
            render: (_, item) => (
                <span className="sp_badge sp_badge_gold">{formatDiscount(item)}</span>
            )
        },
        {
            key: "category",
            label: "Applicable Category",
            render: (val) => <span className="sp_badge sp_badge_blue">{val}</span>
        },
        {
            key: "minOrderValue",
            label: "Min. Order Value",
            render: (val) => (val ? `$${Number(val).toFixed(2)} AUD` : "No Minimum")
        },
        {
            key: "maxDiscount",
            label: "Max Discount Cap",
            render: (val) => (val ? `$${Number(val).toFixed(2)} AUD` : "No Cap")
        },
        {
            key: "usageLimit",
            label: "Redemptions / Limit",
            render: (val, item) => `${item.usedCount || 0} / ${val || "Unlimited"}`
        },
        { key: "startDate", label: "Start Date" },
        { key: "endDate", label: "Expiry Date" },
        {
            key: "description",
            label: "Description",
            colSpan: "full"
        }
    ];

    return (
        <ReusableCRUD
            entityName="Offer"
            entityPlural="Offers"
            subtitle="Create, edit, preview, and manage promotional coupon codes & wholesale discount campaigns."
            items={offers}
            isLoading={isLoading}
            columns={columns}
            formFields={formFields}
            viewFields={viewFields}
            formCols={3}
            viewCols={3}
            showSrNo={true}
            statusFilterOptions={["All", "Active", "Scheduled", "Inactive"]}
            statusKey="status"
            searchKeys={["id", "title", "code", "category", "description"]}
            externalSearch={globalSearch}
            getItemLabel={(item) =>
                item ? `${item.title} (${item.code})` : "Offer"
            }
            onAdd={handleAddOffer}
            onEdit={handleEditOffer}
            onDelete={handleDeleteOffer}
        />
    );
};