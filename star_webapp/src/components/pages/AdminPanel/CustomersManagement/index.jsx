// src\components\pages\AdminPanel\CustomersManagement\index.jsx
import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { toast } from "react-toastify";
import { FaMapMarkerAlt, FaBuilding, FaShoppingBag } from "react-icons/fa";
import ReusableCRUD from "../../../CustomCompos/ReusableCRUD";
import ImageUploadCompo from "../../../CustomCompos/ImageUploadCompo";
import { formatDDMMYYYY } from "../../../CustomCompos/CustomDatePicker";
import "./customersManagement.scss";

const CUSTOMER_STATUS_OPTIONS = [
    { label: "Active", value: "Active" },
    { label: "VIP", value: "VIP" },
    { label: "Pending Verification", value: "Pending Verification" },
    { label: "Suspended", value: "Suspended" }
];

const CUSTOMER_TYPE_OPTIONS = [
    { label: "Wholesale B2B", value: "Wholesale B2B" },
    { label: "Corporate Account", value: "Corporate Account" },
    { label: "Government / Edu", value: "Government / Edu" },
    { label: "Retail / Event", value: "Retail / Event" }
];

const PAYMENT_TERMS_OPTIONS = [
    { label: "Prepaid", value: "Prepaid" },
    { label: "Net 14", value: "Net 14" },
    { label: "Net 30", value: "Net 30" },
    { label: "Net 60", value: "Net 60" }
];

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

const formatCurrency = (val) =>
    Number(val || 0).toLocaleString("en-AU", {
        style: "currency",
        currency: "AUD",
        minimumFractionDigits: 2
    });

const getInitials = (firstName = "", lastName = "") =>
    `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase() || "CU";

const getStatusBadgeClass = (status) => {
    const s = String(status || "").toLowerCase();
    if (s === "active") return "sp_badge sp_badge_green";
    if (s === "vip") return "sp_badge sp_badge_gold";
    if (s === "pending verification") return "sp_badge sp_badge_blue";
    if (s === "suspended") return "sp_badge sp_badge_red";
    return "sp_badge sp_badge_gray";
};

const getTypeBadgeClass = (type) => {
    const t = String(type || "").toLowerCase();
    if (t === "corporate account") return "sp_badge sp_badge_navy";
    if (t === "government / edu") return "sp_badge sp_badge_blue";
    if (t === "wholesale b2b") return "sp_badge sp_badge_outline_navy";
    return "sp_badge sp_badge_gray";
};

const hydrateCustomerRecord = (raw) => {
    const fullName = `${raw.firstName || ""} ${raw.lastName || ""}`.trim();
    return {
        ...raw,
        fullName,
        avatarFiles: raw.avatar ? [{ url: raw.avatar, name: `${raw.id || "customer"}-avatar.jpg` }] : []
    };
};

const INITIAL_CUSTOMERS = [
    {
        id: "CUST-1001",
        firstName: "Daniel",
        lastName: "Brooks",
        email: "daniel.brooks@brisbaneevents.com.au",
        phone: "0412 884 210",
        avatar: "",
        companyName: "Brisbane Corporate Events",
        abn: "51 824 753 556",
        customerType: "Corporate Account",
        paymentTerms: "Net 30",
        creditLimit: 15000,
        taxExempt: false,
        shippingAddress: "Level 12, 180 Ann Street",
        suburb: "Brisbane City",
        state: "QLD",
        postcode: "4000",
        billingAddress: "Level 12, 180 Ann Street, Brisbane City QLD 4000",
        joinedDate: "14/02/2025",
        lastOrderDate: "22/12/2026",
        totalOrders: 14,
        totalSpent: 48250.5,
        status: "VIP",
        adminNotes: "Key Brisbane event agency. Prefers StarTrack Express and digital stitch proofs."
    },
    {
        id: "CUST-1002",
        firstName: "Chloe",
        lastName: "Turner",
        email: "cturner@harbourhealth.org.au",
        phone: "0438 119 405",
        avatar: "",
        companyName: "Harbour Health Group",
        abn: "33 102 417 032",
        customerType: "Corporate Account",
        paymentTerms: "Net 30",
        creditLimit: 10000,
        taxExempt: false,
        shippingAddress: "45 Miller Street",
        suburb: "North Sydney",
        state: "NSW",
        postcode: "2060",
        billingAddress: "PO Box 412, North Sydney NSW 2059",
        joinedDate: "08/05/2025",
        lastOrderDate: "20/12/2026",
        totalOrders: 8,
        totalSpent: 21400.0,
        status: "Active",
        adminNotes: "Orders staff uniforms quarterly. Always include PO number on invoice."
    },
    {
        id: "CUST-1003",
        firstName: "Mark",
        lastName: "Patel",
        email: "mark@apexbuild.com.au",
        phone: "0409 772 931",
        avatar: "",
        companyName: "Apex Constructions",
        abn: "74 172 177 893",
        customerType: "Wholesale B2B",
        paymentTerms: "Net 14",
        creditLimit: 5000,
        taxExempt: false,
        shippingAddress: "Unit 4, 88 Lorimer Street",
        suburb: "Docklands",
        state: "VIC",
        postcode: "3008",
        billingAddress: "Unit 4, 88 Lorimer Street, Docklands VIC 3008",
        joinedDate: "19/08/2025",
        lastOrderDate: "16/12/2026",
        totalOrders: 5,
        totalSpent: 12960.0,
        status: "Active",
        adminNotes: "Deliveries must go to Loading Dock B between 8 AM and 3 PM."
    },
    {
        id: "CUST-1004",
        firstName: "Hannah",
        lastName: "Reid",
        email: "hannah.reid@griffithclubs.edu.au",
        phone: "0421 550 882",
        avatar: "",
        companyName: "Griffith University Clubs",
        abn: "78 106 094 461",
        customerType: "Government / Edu",
        paymentTerms: "Net 30",
        creditLimit: 12000,
        taxExempt: true,
        shippingAddress: "Parklands Drive",
        suburb: "Southport",
        state: "QLD",
        postcode: "4215",
        billingAddress: "Accounts Payable, Parklands Drive, Southport QLD 4215",
        joinedDate: "03/03/2026",
        lastOrderDate: "10/12/2026",
        totalOrders: 6,
        totalSpent: 16480.3,
        status: "Active",
        adminNotes: "University club orientation packs. Leave deliveries at Student Union reception."
    },
    {
        id: "CUST-1005",
        firstName: "Oliver",
        lastName: "Grant",
        email: "oliver@coastalbrew.com.au",
        phone: "0417 203 994",
        avatar: "",
        companyName: "Coastal Brew Co.",
        abn: "62 904 311 208",
        customerType: "Retail / Event",
        paymentTerms: "Prepaid",
        creditLimit: 0,
        taxExempt: false,
        shippingAddress: "14 Surfside Road",
        suburb: "Byron Bay",
        state: "NSW",
        postcode: "2481",
        billingAddress: "14 Surfside Road, Byron Bay NSW 2481",
        joinedDate: "01/12/2026",
        lastOrderDate: "08/12/2026",
        totalOrders: 1,
        totalSpent: 709.5,
        status: "Pending Verification",
        adminNotes: "Requested Net 14 corporate terms; awaiting trade reference check."
    }
];

export default function CustomersManagement() {
    const { globalSearch = "" } = useOutletContext() || {};
    const [customers, setCustomers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // ================= GET ALL CUSTOMERS =================
    const fetchCustomers = async () => {
        setIsLoading(true);
        try {
            /**
             * REPLACE WITH YOUR GET API CALL:
             * const { data } = await apiToken.get("/admin/customers");
             * setCustomers((data.payload || []).map(hydrateCustomerRecord));
             */
            console.log("[CUSTOMERS GET] Fetching all customers...");
            setCustomers(INITIAL_CUSTOMERS.map(hydrateCustomerRecord));
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchCustomers();
    }, []);

    // ================= ADD CUSTOMER (POST) =================
    const handleAddCustomer = async (formValues) => {
        const emailExists = customers.some(
            (c) => c.email.toLowerCase() === String(formValues.email || "").toLowerCase()
        );
        if (emailExists) {
            toast.error(`A customer with email "${formValues.email}" already exists.`);
            return;
        }

        const addPayload = {
            firstName: formValues.firstName,
            lastName: formValues.lastName,
            email: formValues.email,
            phone: formValues.phone,
            avatar: formValues.avatarFiles?.[0]?.url || "",
            companyName: formValues.companyName,
            abn: formValues.abn,
            customerType: formValues.customerType,
            paymentTerms: formValues.paymentTerms,
            creditLimit: formValues.creditLimit === "" ? 0 : Number(formValues.creditLimit),
            taxExempt: Boolean(formValues.taxExempt),
            shippingAddress: formValues.shippingAddress,
            suburb: formValues.suburb,
            state: formValues.state,
            postcode: formValues.postcode,
            billingAddress:
                formValues.billingAddress ||
                `${formValues.shippingAddress}, ${formValues.suburb} ${formValues.state} ${formValues.postcode}`.trim(),
            joinedDate: formValues.joinedDate || formatDDMMYYYY(new Date()),
            status: formValues.status,
            adminNotes: formValues.adminNotes || ""
        };

        console.log("[CUSTOMERS ADD PAYLOAD (POST)]:", addPayload);

        /**
         * REPLACE WITH YOUR POST API CALL:
         * const { data } = await apiToken.post("/admin/customers", addPayload);
         */
        const created = hydrateCustomerRecord({
            ...addPayload,
            id: `CUST-${Math.floor(1010 + Math.random() * 8900)}`,
            totalOrders: 0,
            totalSpent: 0,
            lastOrderDate: ""
        });

        setCustomers((prev) => [created, ...prev]);
        toast.success(`Customer "${created.fullName}" created successfully!`);
    };

    // ================= EDIT CUSTOMER (PATCH / CHANGED FIELDS ONLY) =================
    const handleEditCustomer = async (customerId, changedFields) => {
        const editPayload = { id: customerId };

        Object.entries(changedFields).forEach(([key, val]) => {
            if (key === "avatarFiles") {
                editPayload.avatar = val?.[0]?.url || "";
            } else if (key === "creditLimit") {
                editPayload.creditLimit = val === "" ? 0 : Number(val);
            } else {
                editPayload[key] = val;
            }
        });

        console.log("[CUSTOMERS EDIT PAYLOAD (Changed Fields Only)]:", editPayload);

        /**
         * REPLACE WITH YOUR PATCH/PUT API CALL:
         * await apiToken.patch(`/admin/customers/${customerId}`, editPayload);
         */
        setCustomers((prev) =>
            prev.map((item) =>
                item.id === customerId
                    ? hydrateCustomerRecord({ ...item, ...changedFields, ...editPayload })
                    : item
            )
        );
        toast.success("Customer updated successfully!");
    };

    // ================= DELETE CUSTOMER =================
    const handleDeleteCustomer = async (customerItem) => {
        const deletePayload = { id: customerItem.id, email: customerItem.email };
        console.log("[CUSTOMERS DELETE PAYLOAD]:", deletePayload);

        /**
         * REPLACE WITH YOUR DELETE API CALL:
         * await apiToken.delete(`/admin/customers/${customerItem.id}`);
         */
        setCustomers((prev) => prev.filter((item) => item.id !== customerItem.id));
        toast.info(`Customer "${customerItem.fullName}" deleted.`);
    };

    // ================= TABLE COLUMNS (minWidth >= 150px for Horizontal Scroll) =================
    const columns = [
        {
            key: "fullName",
            label: "Customer",
            minWidth: 245,
            render: (_, item) => (
                <div className="cust_identity_cell">
                    {item.avatar ? (
                        <img
                            src={item.avatar}
                            alt={item.fullName}
                            className="crud_img_table_sm crud_img_round"
                            loading="lazy"
                        />
                    ) : (
                        <span className="cust_avatar_initials">
                            {getInitials(item.firstName, item.lastName)}
                        </span>
                    )}
                    <div className="cust_identity_meta">
                        <strong className="cust_primary_txt">{item.fullName}</strong>
                        <span className="cust_sub_meta">{item.email}</span>
                    </div>
                </div>
            )
        },
        {
            key: "companyName",
            label: "Company & Type",
            minWidth: 210,
            render: (val, item) => (
                <div className="cust_stack_cell">
                    <strong className="cust_primary_txt">{val || "Individual"}</strong>
                    <span className={getTypeBadgeClass(item.customerType)}>
                        {item.customerType}
                    </span>
                </div>
            )
        },
        {
            key: "phone",
            label: "Contact & Location",
            minWidth: 185,
            render: (val, item) => (
                <div className="cust_stack_cell">
                    <span className="cust_phone_txt">{val || "—"}</span>
                    <span className="cust_sub_meta">
                        {[item.suburb, item.state, item.postcode].filter(Boolean).join(", ") || "—"}
                    </span>
                </div>
            )
        },
        {
            key: "paymentTerms",
            label: "Terms & Credit",
            minWidth: 165,
            render: (val, item) => (
                <div className="cust_stack_cell">
                    <span className="sp_badge sp_badge_blue">{val}</span>
                    <span className="cust_sub_meta">
                        {item.creditLimit > 0
                            ? `Limit: ${formatCurrency(item.creditLimit)}`
                            : "No credit line"}
                    </span>
                </div>
            )
        },
        {
            key: "totalOrders",
            label: "Orders & Spend",
            minWidth: 165,
            render: (val, item) => (
                <div className="cust_stack_cell">
                    <strong className="cust_spend_val">{formatCurrency(item.totalSpent)}</strong>
                    <span className="cust_sub_meta">
                        {val || 0} {val === 1 ? "order" : "orders"}
                    </span>
                </div>
            )
        },
        {
            key: "joinedDate",
            label: "Joined",
            minWidth: 130,
            render: (val) => <span className="cust_date_nowrap">{val || "—"}</span>
        },
        {
            key: "status",
            label: "Status",
            minWidth: 165,
            render: (val) => <span className={getStatusBadgeClass(val)}>{val}</span>
        }
    ];

    // ================= 3-COLUMN ADD / EDIT FORM FIELDS =================
    const formFields = [
        {
            name: "firstName",
            label: "First Name",
            type: "text",
            required: "First name is required.",
            placeholder: "e.g. Daniel",
            validation: {
                minLength: { value: 2, message: "Minimum 2 characters required." }
            }
        },
        {
            name: "lastName",
            label: "Last Name",
            type: "text",
            required: "Last name is required.",
            placeholder: "e.g. Brooks",
            validation: {
                minLength: { value: 2, message: "Minimum 2 characters required." }
            }
        },
        {
            name: "email",
            label: "Email Address",
            type: "email",
            required: "Email address is required.",
            placeholder: "customer@company.com.au",
            validation: {
                pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Enter a valid email address."
                }
            }
        },
        {
            name: "phone",
            label: "Phone Number",
            type: "tel",
            required: "Phone number is required.",
            placeholder: "e.g. 0412 884 210"
        },
        {
            name: "companyName",
            label: "Company / Organisation",
            type: "text",
            placeholder: "e.g. Brisbane Corporate Events"
        },
        {
            name: "abn",
            label: "ABN (Optional)",
            type: "text",
            placeholder: "e.g. 51 824 753 556",
            validation: {
                pattern: {
                    value: /^(\d[\s]?){11}$|^$/,
                    message: "ABN must contain 11 digits."
                }
            }
        },
        {
            name: "customerType",
            label: "Account Type",
            type: "select",
            required: "Account type is required.",
            defaultValue: "Wholesale B2B",
            options: CUSTOMER_TYPE_OPTIONS
        },
        {
            name: "paymentTerms",
            label: "Payment Terms",
            type: "select",
            required: "Payment terms are required.",
            defaultValue: "Prepaid",
            options: PAYMENT_TERMS_OPTIONS
        },
        {
            name: "creditLimit",
            label: "Credit Limit (AUD)",
            type: "number",
            step: "0.01",
            min: 0,
            defaultValue: 0,
            placeholder: "e.g. 10000"
        },
        {
            name: "status",
            label: "Account Status",
            type: "select",
            required: "Account status is required.",
            defaultValue: "Active",
            options: CUSTOMER_STATUS_OPTIONS
        },
        {
            name: "joinedDate",
            label: "Joined Date",
            type: "date",
            defaultValue: formatDDMMYYYY(new Date()),
            placeholder: "dd/mm/yyyy"
        },
        {
            name: "taxExempt",
            label: "GST / Tax Exempt Account",
            type: "checkbox",
            defaultValue: false
        },
        {
            name: "shippingAddress",
            label: "Shipping Street Address",
            type: "text",
            required: "Shipping address is required.",
            placeholder: "e.g. Level 12, 180 Ann Street",
            colSpan: 2
        },
        {
            name: "suburb",
            label: "Suburb / City",
            type: "text",
            required: "Suburb is required.",
            placeholder: "e.g. Brisbane City"
        },
        {
            name: "state",
            label: "State / Territory",
            type: "select",
            required: "State is required.",
            defaultValue: "QLD",
            options: AU_STATE_OPTIONS
        },
        {
            name: "postcode",
            label: "Postcode",
            type: "text",
            required: "Postcode is required.",
            placeholder: "e.g. 4000",
            validation: {
                pattern: {
                    value: /^\d{4}$/,
                    message: "Enter a valid 4-digit Australian postcode."
                }
            }
        },
        {
            name: "billingAddress",
            label: "Billing Address (Leave blank if same as shipping)",
            type: "text",
            placeholder: "Optional separate billing or PO Box address",
            colSpan: "full"
        },
        {
            name: "avatarFiles",
            label: "Profile Photo / Company Logo (Optional)",
            type: "custom",
            defaultValue: [],
            colSpan: "full",
            render: ({ value, onChange }) => (
                <ImageUploadCompo
                    isMultipleUpload={false}
                    imgType="customer-avatar"
                    acceptPdf={false}
                    acceptVector={false}
                    useAuthToken={false}
                    value={Array.isArray(value) ? value : []}
                    onChange={(files) => onChange(files)}
                    helperLabel="Upload customer avatar or company logo"
                />
            )
        },
        {
            name: "adminNotes",
            label: "Internal Account Notes",
            type: "textarea",
            rows: 3,
            placeholder: "Delivery preferences, PO requirements, or account manager notes...",
            colSpan: "full"
        }
    ];

    // ================= COMPLETE 3-COLUMN VIEW MODAL =================
    const viewFields = [
        {
            key: "avatar",
            label: "Customer Profile",
            colSpan: "full",
            render: (val, item) => (
                <div className="cust_view_profile_banner">
                    {val ? (
                        <img
                            src={val}
                            alt={item.fullName}
                            className="crud_img_view_sm crud_img_round"
                        />
                    ) : (
                        <span className="cust_view_initials">
                            {getInitials(item.firstName, item.lastName)}
                        </span>
                    )}
                    <div className="cust_view_profile_info">
                        <h3>{item.fullName}</h3>
                        <div className="cust_view_badges">
                            <span className="sp_badge sp_badge_code">{item.id}</span>
                            <span className={getStatusBadgeClass(item.status)}>{item.status}</span>
                            <span className={getTypeBadgeClass(item.customerType)}>
                                {item.customerType}
                            </span>
                        </div>
                    </div>
                </div>
            )
        },
        {
            key: "email",
            label: "Email Address",
            render: (val) => (
                <a href={`mailto:${val}`} className="cust_contact_link">
                    {val}
                </a>
            )
        },
        {
            key: "phone",
            label: "Phone Number",
            render: (val) =>
                val ? (
                    <a href={`tel:${val}`} className="cust_contact_link">
                        {val}
                    </a>
                ) : (
                    "—"
                )
        },
        {
            key: "companyName",
            label: "Company / Organisation",
            render: (val) => (
                <span className="cust_inline_ico">
                    <FaBuilding /> {val || "Individual"}
                </span>
            )
        },
        { key: "abn", label: "ABN", render: (val) => val || "—" },
        {
            key: "paymentTerms",
            label: "Payment Terms",
            render: (val) => <span className="sp_badge sp_badge_blue">{val}</span>
        },
        {
            key: "creditLimit",
            label: "Credit Limit",
            render: (val) => (Number(val) > 0 ? formatCurrency(val) : "No Credit Line")
        },
        {
            key: "taxExempt",
            label: "Tax Status",
            render: (val) => (
                <span className={`sp_badge ${val ? "sp_badge_gold" : "sp_badge_gray"}`}>
                    {val ? "GST Exempt" : "Standard GST (10%)"}
                </span>
            )
        },
        { key: "joinedDate", label: "Joined Date" },
        {
            key: "lastOrderDate",
            label: "Last Order Date",
            render: (val) => val || "No orders yet"
        },
        {
            key: "totalOrders",
            label: "Lifetime Orders",
            render: (val) => (
                <span className="cust_inline_ico">
                    <FaShoppingBag /> {val || 0} {val === 1 ? "Order" : "Orders"}
                </span>
            )
        },
        {
            key: "totalSpent",
            label: "Lifetime Spend (AUD)",
            colSpan: 2,
            render: (val) => (
                <strong className="cust_view_spend">{formatCurrency(val)}</strong>
            )
        },
        {
            key: "shippingAddress",
            label: "Shipping Address",
            colSpan: 2,
            render: (val, item) => (
                <span className="cust_inline_ico">
                    <FaMapMarkerAlt />{" "}
                    {[val, item.suburb, item.state, item.postcode].filter(Boolean).join(", ") ||
                        "—"}
                </span>
            )
        },
        {
            key: "billingAddress",
            label: "Billing Address",
            colSpan: 1,
            render: (val) => val || "Same as shipping"
        },
        {
            key: "adminNotes",
            label: "Internal Account Notes",
            colSpan: "full",
            render: (val) =>
                val ? (
                    <p className="cust_note_para">{val}</p>
                ) : (
                    <span className="cust_muted_txt">No internal notes recorded.</span>
                )
        }
    ];

    return (
        <div className="customers_management_page">
            <ReusableCRUD
                entityName="Customer"
                entityPlural="Customers"
                subtitle="Manage B2B wholesale accounts, corporate buyers, ABN details, payment terms, credit limits, and delivery addresses."
                items={customers}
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
                    "Active",
                    "VIP",
                    "Pending Verification",
                    "Suspended"
                ]}
                statusKey="status"
                searchKeys={[
                    "id",
                    "fullName",
                    "email",
                    "phone",
                    "companyName",
                    "abn",
                    "customerType",
                    "suburb",
                    "state",
                    "postcode"
                ]}
                externalSearch={globalSearch}
                getItemLabel={(item) =>
                    item ? `${item.fullName} (${item.id})` : "Customer"
                }
                onAdd={handleAddCustomer}
                onEdit={handleEditCustomer}
                onDelete={handleDeleteCustomer}
            />
        </div>
    );
};