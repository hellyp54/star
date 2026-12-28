// src\components\pages\AdminPanel\EnquiriesManagement\index.jsx
import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { toast } from "react-toastify";
import ReusableCRUD from "../../../CustomCompos/ReusableCRUD";
import { formatDDMMYYYY } from "../../../CustomCompos/CustomDatePicker";
import "./enquiriesManagement.scss";

const ENQUIRY_STATUS_OPTIONS = [
    { label: "New", value: "New" },
    { label: "In Progress", value: "In Progress" },
    { label: "Replied", value: "Replied" },
    { label: "Closed", value: "Closed" }
];

const PRIORITY_OPTIONS = [
    { label: "High", value: "High" },
    { label: "Medium", value: "Medium" },
    { label: "Low", value: "Low" }
];

const ASSIGNED_TO_OPTIONS = [
    { label: "Sales Team (Brisbane)", value: "Sales Team (Brisbane)" },
    { label: "Sarah Mitchell", value: "Sarah Mitchell" },
    { label: "Liam O'Connor", value: "Liam O'Connor" },
    { label: "Artwork Desk", value: "Artwork Desk" }
];

const INITIAL_ENQUIRIES = [
    {
        id: "ENQ-2041",
        customerName: "Daniel Brooks",
        email: "daniel.brooks@brisbaneevents.com.au",
        phone: "0412 884 210",
        company: "Brisbane Corporate Events",
        inquiryType: "Order Support",
        subject: "Question about Split Delivery to Two Brisbane Offices",
        message:
            "Hi team, can our upcoming merchandise order be split across two Brisbane CBD reception desks once ready?",
        receivedDate: "12/12/2026",
        followUpDate: "15/12/2026",
        priority: "High",
        status: "New",
        assignedTo: "Sales Team (Brisbane)",
        replyMessage: "",
        sendEmail: true,
        repliedAt: "",
        adminNotes: ""
    },
    {
        id: "ENQ-2040",
        customerName: "Chloe Turner",
        email: "cturner@harbourhealth.org.au",
        phone: "0438 119 405",
        company: "Harbour Health Group",
        inquiryType: "Sample Request",
        subject: "Sample Request — Academy Womens Short Sleeve Polo (P510LS)",
        message:
            "Requesting 2 unbranded samples (Size 10 & Size 14 in Corporate Navy) to check fabric breathability before placing our 180-unit uniform order.",
        receivedDate: "11/12/2026",
        followUpDate: "14/12/2026",
        priority: "Medium",
        status: "In Progress",
        assignedTo: "Sarah Mitchell",
        replyMessage: "",
        sendEmail: true,
        repliedAt: "",
        adminNotes: "Samples packed at Brisbane warehouse; courier tracking to be emailed."
    },
    {
        id: "ENQ-2039",
        customerName: "Mark Patel",
        email: "mark@apexbuild.com.au",
        phone: "0409 772 931",
        company: "Apex Constructions",
        inquiryType: "Artwork Help",
        subject: "Vector Conversion Needed for Hoodie Embroidery",
        message:
            "We only have a high-res PNG of our new company crest. Can your design team convert it into an embroidery-ready format for 60 hoodies?",
        receivedDate: "09/12/2026",
        followUpDate: "12/12/2026",
        priority: "Medium",
        status: "Replied",
        assignedTo: "Artwork Desk",
        replyMessage:
            "Hi Mark, our artwork team has digitised your crest for embroidery. Please review the attached stitch proof PDF and reply with your approval to start production.",
        sendEmail: true,
        repliedAt: "10/12/2026",
        adminNotes: "Sent digitised stitch proof PDF on 10/12/2026; awaiting client sign-off."
    },
    {
        id: "ENQ-2038",
        customerName: "Hannah Reid",
        email: "hannah.reid@griffithclubs.edu.au",
        phone: "0421 550 882",
        company: "Griffith University Clubs",
        inquiryType: "General Contact",
        subject: "Delivery Lead Time to Gold Coast Campus",
        message:
            "Could you confirm standard dispatch time for 500x Colourful Calico Tote Bags with 1-colour screen print to Southport QLD?",
        receivedDate: "05/12/2026",
        followUpDate: "06/12/2026",
        priority: "Low",
        status: "Closed",
        assignedTo: "Liam O'Connor",
        replyMessage:
            "Hi Hannah, standard turnaround for 500 screen-printed calico totes is 4–6 business days from artwork approval, with next-day delivery to Southport QLD.",
        sendEmail: true,
        repliedAt: "06/12/2026",
        adminNotes: "Confirmed 4–6 business days lead time. Client converted to Order #SP-2026-8402."
    }
];

const getStatusBadgeClass = (status) => {
    const s = String(status || "").toLowerCase();
    if (s === "new") return "sp_badge sp_badge_navy";
    if (s === "in progress") return "sp_badge sp_badge_gold";
    if (s === "replied") return "sp_badge sp_badge_green";
    if (s === "closed") return "sp_badge sp_badge_gray";
    return "sp_badge sp_badge_blue";
};

const getPriorityBadgeClass = (priority) => {
    const p = String(priority || "").toLowerCase();
    if (p === "high") return "sp_badge sp_badge_red";
    if (p === "medium") return "sp_badge sp_badge_gold";
    return "sp_badge sp_badge_blue";
};

export default function EnquiriesManagement() {
    const { globalSearch = "" } = useOutletContext() || {};
    const [enquiries, setEnquiries] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // ================= GET ALL INQUIRIES =================
    const fetchEnquiries = async () => {
        setIsLoading(true);
        try {
            /**
             * REPLACE WITH YOUR GET API CALL:
             * const { data } = await apiToken.get("/admin/enquiries");
             * setEnquiries(data.payload || []);
             */
            console.log("[ENQUIRIES GET] Fetching all customer enquiries...");
            setEnquiries(INITIAL_ENQUIRIES);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchEnquiries();
    }, []);

    // ================= UPDATE INQUIRY (ONLY CHANGED FIELDS) =================
    const handleUpdateEnquiry = async (enquiryId, changedPayload, fullNormalized) => {
        const isReplying =
            changedPayload.status === "Replied" || Boolean(changedPayload.replyMessage);

        const updatePayload = {
            id: enquiryId,
            ...changedPayload,
            ...(isReplying
                ? {
                    repliedAt: formatDDMMYYYY(new Date()),
                    sendEmail: Boolean(fullNormalized?.sendEmail)
                }
                : {})
        };

        console.log("[ENQUIRIES UPDATE PAYLOAD (Changed Fields Only)]:", updatePayload);

        /**
         * REPLACE WITH YOUR PATCH/PUT API CALL:
         * await apiToken.patch(`/admin/enquiries/${enquiryId}`, updatePayload);
         */
        setEnquiries((prev) =>
            prev.map((item) =>
                item.id === enquiryId
                    ? {
                        ...item,
                        ...changedPayload,
                        ...(isReplying ? { repliedAt: updatePayload.repliedAt } : {})
                    }
                    : item
            )
        );

        if (isReplying && fullNormalized?.sendEmail) {
            toast.success(`Reply sent to customer & Inquiry #${enquiryId} updated!`);
        } else {
            toast.success(`Inquiry #${enquiryId} updated successfully!`);
        }
    };

    // Table & Mobile Card Columns
    const columns = [
        {
            key: "customerName",
            label: "Customer",
            render: (_, item) => (
                <div className="enq_customer_cell">
                    <strong className="enq_customer_name">{item.customerName}</strong>
                    <span className="enq_sub_meta">{item.email}</span>
                </div>
            )
        },
        {
            key: "inquiryType",
            label: "Type",
            render: (val) => <span className="sp_badge sp_badge_outline_navy">{val}</span>
        },
        {
            key: "subject",
            label: "Subject",
            render: (val, item) => (
                <div className="enq_subject_cell">
                    <strong className="enq_subject_text">{val}</strong>
                    {item.company && <span className="enq_sub_meta">{item.company}</span>}
                </div>
            ),
            minWidth: 250,
        },
        {
            key: "priority",
            label: "Priority",
            render: (val) => <span className={getPriorityBadgeClass(val)}>{val}</span>
        },
        {
            key: "receivedDate",
            label: "Received",
            render: (val) => <span className="enq_date_nowrap">{val}</span>
        },
        {
            key: "status",
            label: "Status",
            render: (val) => <span className={getStatusBadgeClass(val)}>{val}</span>
        }
    ];

    // Update Modal Fields (Customer fields read-only; Reply Message required when Status = "Replied")
    const formFields = [
        {
            name: "customerName",
            label: "Customer Name",
            type: "text",
            disabled: true
        },
        {
            name: "email",
            label: "Customer Email",
            type: "text",
            disabled: true
        },
        {
            name: "inquiryType",
            label: "Inquiry Type",
            type: "text",
            disabled: true
        },
        {
            name: "receivedDate",
            label: "Received Date",
            type: "date",
            disabled: true
        },
        {
            name: "status",
            label: "Inquiry Status",
            type: "select",
            required: "Status is required.",
            options: ENQUIRY_STATUS_OPTIONS
        },
        {
            name: "priority",
            label: "Priority",
            type: "select",
            required: "Priority is required.",
            options: PRIORITY_OPTIONS
        },
        {
            name: "assignedTo",
            label: "Assigned To",
            type: "select",
            required: "Please assign a handler.",
            options: ASSIGNED_TO_OPTIONS
        },
        {
            name: "followUpDate",
            label: "Follow-Up Date",
            type: "date",
            placeholder: "dd/mm/yyyy",
            minDateField: "receivedDate"
        },
        {
            name: "adminNotes",
            label: "Internal Admin Notes (Private)",
            type: "textarea",
            rows: 3,
            placeholder: "Internal coordination notes (never shown to the customer)...",
            colSpan: "full"
        },
        {
            name: "replyMessage",
            label: "Customer Reply Message",
            type: "textarea",
            rows: 4,
            placeholder: "Write the response to send to the customer...",
            hint: 'Required when Inquiry Status is set to "Replied".',
            colSpan: "full",
            customValidate: (val, allValues) => {
                const trimmed = String(val || "").trim();
                if (allValues?.status === "Replied" && trimmed.length < 10) {
                    return "Please enter a reply message (at least 10 characters) before marking as Replied.";
                }
                return true;
            }
        },
        {
            name: "sendEmail",
            label: "Send this reply via email to the customer",
            type: "checkbox",
            defaultValue: true,
            colSpan: "full"
        },
    ];

    // View Details Modal Fields (3-Column Grid)
    const viewFields = [
        {
            key: "id",
            label: "Inquiry ID",
            render: (val) => <span className="sp_badge sp_badge_code">{val}</span>
        },
        {
            key: "status",
            label: "Status",
            render: (val) => <span className={getStatusBadgeClass(val)}>{val}</span>
        },
        {
            key: "priority",
            label: "Priority",
            render: (val) => <span className={getPriorityBadgeClass(val)}>{val}</span>
        },
        { key: "customerName", label: "Customer Name" },
        {
            key: "email",
            label: "Email Address",
            render: (val) => (
                <a href={`mailto:${val}`} className="enq_contact_link">
                    {val}
                </a>
            )
        },
        {
            key: "phone",
            label: "Phone",
            render: (val) =>
                val ? (
                    <a href={`tel:${val}`} className="enq_contact_link">
                        {val}
                    </a>
                ) : (
                    "—"
                )
        },
        { key: "company", label: "Company / Organisation" },
        {
            key: "inquiryType",
            label: "Inquiry Type",
            render: (val) => <span className="sp_badge sp_badge_outline_navy">{val}</span>
        },
        { key: "assignedTo", label: "Assigned To" },
        { key: "receivedDate", label: "Received Date" },
        { key: "followUpDate", label: "Follow-Up Date" },
        {
            key: "repliedAt",
            label: "Replied On",
            render: (val) =>
                val ? (
                    <span className="enq_date_nowrap">{val}</span>
                ) : (
                    <span className="enq_muted_text">Not replied yet</span>
                )
        },
        { key: "subject", label: "Subject", colSpan: "full" },
        {
            key: "message",
            label: "Customer Message",
            colSpan: "full",
            render: (val) => <p className="enq_message_body">{val}</p>
        },
        {
            key: "replyMessage",
            label: "Reply Sent to Customer",
            colSpan: "full",
            render: (val) =>
                val ? (
                    <p className="enq_reply_body">{val}</p>
                ) : (
                    <span className="enq_muted_text">No reply sent yet.</span>
                )
        },
        {
            key: "adminNotes",
            label: "Internal Admin Notes",
            colSpan: "full",
            render: (val) =>
                val ? (
                    <p className="enq_message_body">{val}</p>
                ) : (
                    <span className="enq_muted_text">No internal notes recorded.</span>
                )
        }
    ];

    return (
        <div className="enquiries_management_page">
            <ReusableCRUD
                entityName="Inquiry"
                entityPlural="Inquiries"
                subtitle="Review customer enquiries, sample requests, and quote messages. Update status, send replies, and track internal notes."
                items={enquiries}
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
                statusFilterOptions={["All", "New", "In Progress", "Replied", "Closed"]}
                statusKey="status"
                searchKeys={[
                    "id",
                    "customerName",
                    "email",
                    "company",
                    "inquiryType",
                    "subject",
                    "message",
                    "replyMessage",
                    "assignedTo"
                ]}
                externalSearch={globalSearch}
                getItemLabel={(item) =>
                    item ? `${item.id} (${item.customerName})` : "Inquiry"
                }
                onEdit={handleUpdateEnquiry}
            />
        </div>
    );
};