// src\components\pages\AdminPanel\ArtworkProofsManagement\index.jsx
import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { toast } from "react-toastify";
import {
    FaEye,
    FaDownload,
    FaExternalLinkAlt,
    FaFilePdf,
    FaFileCode,
    FaImage,
    FaPalette,
    FaRulerCombined
} from "react-icons/fa";
import ReusableCRUD from "../../../CustomCompos/ReusableCRUD";
import CustomModal from "../../../CustomCompos/CustomModal";
import CustomButton from "../../../CustomCompos/CustomButton";
import ImageUploadCompo from "../../../CustomCompos/ImageUploadCompo";
import { formatDDMMYYYY } from "../../../CustomCompos/CustomDatePicker";
import { getImageUrl } from "../../../../api/auth";
import "./artworkProofsManagement.scss";

const PROOF_STATUS_OPTIONS = [
    { label: "Awaiting Artwork", value: "Awaiting Artwork" },
    { label: "In Design", value: "In Design" },
    { label: "Proof Sent", value: "Proof Sent" },
    { label: "Revision Requested", value: "Revision Requested" },
    { label: "Approved", value: "Approved" },
    { label: "Rejected", value: "Rejected" }
];

const REFERENCE_TYPE_OPTIONS = [
    { label: "Order", value: "Order" },
    { label: "Quote Request", value: "Quote Request" }
];

const DESIGNER_OPTIONS = [
    { label: "Artwork Desk", value: "Artwork Desk" },
    { label: "Maya Lin", value: "Maya Lin" },
    { label: "Liam O'Connor", value: "Liam O'Connor" },
    { label: "Senior Pre-Press", value: "Senior Pre-Press" }
];

const getProofStatusBadge = (status) => {
    const s = String(status || "").toLowerCase();
    if (s === "awaiting artwork") return "sp_badge sp_badge_gray";
    if (s === "in design") return "sp_badge sp_badge_navy";
    if (s === "proof sent") return "sp_badge sp_badge_blue";
    if (s === "revision requested") return "sp_badge sp_badge_gold";
    if (s === "approved") return "sp_badge sp_badge_green";
    if (s === "rejected") return "sp_badge sp_badge_red";
    return "sp_badge sp_badge_gray";
};

const getArtworkFileInfo = (file) => {
    if (!file) return null;
    const name = file.name || String(file.url || "").split("/").pop() || "artwork-file";
    const ext = name.includes(".") ? name.split(".").pop().toLowerCase() : "";
    const resolvedUrl = file.url
        ? /^https?:\/\//i.test(file.url) || file.url.startsWith("data:")
            ? file.url
            : getImageUrl(file.url)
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

const INITIAL_ARTWORK_PROOFS = [
    {
        id: "PRF-2026-301",
        referenceType: "Order",
        referenceId: "SP-2026-8415",
        customerName: "Daniel Brooks",
        companyName: "Brisbane Corporate Events",
        customerEmail: "daniel.brooks@brisbaneevents.com.au",
        productName: "Academy Womens Short Sleeve Polo",
        sku: "P510LS",
        decorationMethod: "Embroidery (Left Chest)",
        printDimensions: "90mm W × 42mm H",
        pmsColors: "PMS 289C (Navy), White, Metallic Gold",
        version: "v2",
        assignedDesigner: "Artwork Desk",
        submittedDate: "22/12/2026",
        proofSentDate: "23/12/2026",
        approvedDate: "",
        status: "Proof Sent",
        customerArtworkFiles: [
            {
                name: "bce-crest-2026.png",
                url: "https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=800&q=85"
            }
        ],
        proofMockupFiles: [
            {
                name: "SP-2026-8415-P510LS-proof-v2.png",
                url: "https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?auto=format&fit=crop&w=800&q=85"
            }
        ],
        clientFeedback: "v1 logo looked slightly small — bumped width to 90mm in v2.",
        designerNotes: "Digitised stitch count: 6,420 stitches. Ready for production once approved.",
        sendProofEmail: true
    },
    {
        id: "PRF-2026-300",
        referenceType: "Order",
        referenceId: "SP-2026-8412",
        customerName: "Chloe Turner",
        companyName: "Harbour Health Group",
        customerEmail: "cturner@harbourhealth.org.au",
        productName: "Brushed Fleece Corporate Hoodie",
        sku: "H301FL",
        decorationMethod: "Embroidery (Left Chest)",
        printDimensions: "95mm W × 38mm H",
        pmsColors: "White, PMS 326C (Teal)",
        version: "v1",
        assignedDesigner: "Maya Lin",
        submittedDate: "20/12/2026",
        proofSentDate: "21/12/2026",
        approvedDate: "21/12/2026",
        status: "Approved",
        customerArtworkFiles: [
            {
                name: "harbour-health-logo.eps",
                url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=85"
            }
        ],
        proofMockupFiles: [
            {
                name: "SP-2026-8412-H301FL-proof-v1.png",
                url: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=85"
            }
        ],
        clientFeedback: "Approved as shown. Please proceed to embroidery.",
        designerNotes: "Signed off by client via email. Sent to embroidery floor.",
        sendProofEmail: true
    },
    {
        id: "PRF-2026-299",
        referenceType: "Quote Request",
        referenceId: "QT-2026-501",
        customerName: "Rachel Donovan",
        companyName: "Suncorp Events QLD",
        customerEmail: "rachel.donovan@suncorpevents.com.au",
        productName: "Aeronaut Backpack 25",
        sku: "BG401AE",
        decorationMethod: "Embroidery (Front Panel)",
        printDimensions: "110mm W × 55mm H",
        pmsColors: "PMS 3425C (Green), PMS 1235C (Gold)",
        version: "v1",
        assignedDesigner: "Senior Pre-Press",
        submittedDate: "23/12/2026",
        proofSentDate: "",
        approvedDate: "",
        status: "In Design",
        customerArtworkFiles: [
            {
                name: "suncorp-summit-logo.png",
                url: "https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=800&q=85"
            }
        ],
        proofMockupFiles: [],
        clientFeedback: "",
        designerNotes: "Converting PNG crest to clean vector outline for front pocket placement.",
        sendProofEmail: false
    },
    {
        id: "PRF-2026-298",
        referenceType: "Order",
        referenceId: "SP-2026-8409",
        customerName: "Mark Patel",
        companyName: "Apex Constructions",
        customerEmail: "mark@apexbuild.com.au",
        productName: "Summit Vacuum Insulated Bottle 750ml",
        sku: "DR501SM",
        decorationMethod: "Rotary Laser Engraving",
        printDimensions: "40mm W × 120mm H (Vertical)",
        pmsColors: "Stainless Steel Reveal (No Ink)",
        version: "v2",
        assignedDesigner: "Liam O'Connor",
        submittedDate: "16/12/2026",
        proofSentDate: "17/12/2026",
        approvedDate: "",
        status: "Revision Requested",
        customerArtworkFiles: [
            {
                name: "apex-monogram.png",
                url: "https://images.unsplash.com/photo-1634942537034-2531766767d1?auto=format&fit=crop&w=800&q=85"
            }
        ],
        proofMockupFiles: [
            {
                name: "SP-2026-8409-DR501SM-proof-v1.png",
                url: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=85"
            }
        ],
        clientFeedback: "Can we rotate the monogram vertically along the bottle body?",
        designerNotes: "Updating rotary template to vertical orientation for v2.",
        sendProofEmail: true
    }
];

export default function ArtworkProofsManagement() {
    const { globalSearch = "" } = useOutletContext() || {};
    const [proofs, setProofs] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [previewFile, setPreviewFile] = useState(null);
    const [isDownloading, setIsDownloading] = useState(false);

    // ================= GET ALL ARTWORK PROOFS =================
    const fetchArtworkProofs = async () => {
        setIsLoading(true);
        try {
            /**
             * REPLACE WITH YOUR GET API CALL:
             * const { data } = await apiToken.get("/admin/artwork-proofs");
             * setProofs(data.payload || []);
             */
            console.log("[ARTWORK PROOFS GET] Fetching all artwork proofs...");
            setProofs(INITIAL_ARTWORK_PROOFS);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchArtworkProofs();
    }, []);

    // ================= DOWNLOAD ARTWORK / PROOF FILE =================
    const handleDownloadFile = async (artInfo) => {
        if (!artInfo?.url) {
            toast.warning("File URL is not available for download.");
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
            link.download = artInfo.name || "artwork-proof";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(blobUrl);

            toast.success(`Downloading "${artInfo.name}"...`);
        } catch {
            const link = document.createElement("a");
            link.href = artInfo.url;
            link.download = artInfo.name || "artwork-proof";
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } finally {
            setIsDownloading(false);
        }
    };

    // ================= ADD ARTWORK PROOF (POST) =================
    const handleAddProof = async (formValues) => {
        const autoSentDate =
            formValues.status === "Proof Sent" && !formValues.proofSentDate
                ? formatDDMMYYYY(new Date())
                : formValues.proofSentDate;

        const autoApprovedDate =
            formValues.status === "Approved" && !formValues.approvedDate
                ? formatDDMMYYYY(new Date())
                : formValues.approvedDate;

        const addPayload = {
            referenceType: formValues.referenceType,
            referenceId: formValues.referenceId,
            customerName: formValues.customerName,
            companyName: formValues.companyName,
            customerEmail: formValues.customerEmail,
            productName: formValues.productName,
            sku: formValues.sku,
            decorationMethod: formValues.decorationMethod,
            printDimensions: formValues.printDimensions,
            pmsColors: formValues.pmsColors,
            version: formValues.version || "v1",
            assignedDesigner: formValues.assignedDesigner,
            submittedDate: formValues.submittedDate || formatDDMMYYYY(new Date()),
            proofSentDate: autoSentDate || "",
            approvedDate: autoApprovedDate || "",
            status: formValues.status,
            customerArtworkFiles: formValues.customerArtworkFiles || [],
            proofMockupFiles: formValues.proofMockupFiles || [],
            clientFeedback: formValues.clientFeedback || "",
            designerNotes: formValues.designerNotes || "",
            sendProofEmail: Boolean(formValues.sendProofEmail)
        };

        console.log("[ARTWORK PROOFS ADD PAYLOAD (POST)]:", addPayload);

        /**
         * REPLACE WITH YOUR POST API CALL:
         * const { data } = await apiToken.post("/admin/artwork-proofs", addPayload);
         */
        const created = {
            ...addPayload,
            id: `PRF-2026-${Math.floor(310 + Math.random() * 680)}`
        };

        setProofs((prev) => [created, ...prev]);
        toast.success(
            addPayload.sendProofEmail
                ? `Proof #${created.id} created & emailed to ${created.customerEmail}!`
                : `Proof #${created.id} created successfully!`
        );
    };

    // ================= EDIT ARTWORK PROOF (CHANGED FIELDS ONLY) =================
    const handleEditProof = async (proofId, changedFields, fullNormalized) => {
        const autoSentDate =
            changedFields.status === "Proof Sent" && !fullNormalized?.proofSentDate
                ? formatDDMMYYYY(new Date())
                : undefined;

        const autoApprovedDate =
            changedFields.status === "Approved" && !fullNormalized?.approvedDate
                ? formatDDMMYYYY(new Date())
                : undefined;

        const editPayload = {
            id: proofId,
            ...changedFields,
            ...(autoSentDate ? { proofSentDate: autoSentDate } : {}),
            ...(autoApprovedDate ? { approvedDate: autoApprovedDate } : {}),
            sendProofEmail: Boolean(fullNormalized?.sendProofEmail)
        };

        console.log("[ARTWORK PROOFS EDIT PAYLOAD (Changed Fields Only)]:", editPayload);

        /**
         * REPLACE WITH YOUR PATCH/PUT API CALL:
         * await apiToken.patch(`/admin/artwork-proofs/${proofId}`, editPayload);
         */
        setProofs((prev) =>
            prev.map((item) =>
                item.id === proofId
                    ? {
                        ...item,
                        ...changedFields,
                        ...(autoSentDate ? { proofSentDate: autoSentDate } : {}),
                        ...(autoApprovedDate ? { approvedDate: autoApprovedDate } : {})
                    }
                    : item
            )
        );

        if (fullNormalized?.sendProofEmail && changedFields.status === "Proof Sent") {
            toast.success(`Digital proof #${proofId} emailed to customer & updated!`);
        } else {
            toast.success(`Artwork Proof #${proofId} updated successfully!`);
        }
    };

    // ================= DELETE ARTWORK PROOF =================
    const handleDeleteProof = async (proofItem) => {
        const deletePayload = { id: proofItem.id, referenceId: proofItem.referenceId };
        console.log("[ARTWORK PROOFS DELETE PAYLOAD]:", deletePayload);

        /**
         * REPLACE WITH YOUR DELETE API CALL:
         * await apiToken.delete(`/admin/artwork-proofs/${proofItem.id}`);
         */
        setProofs((prev) => prev.filter((item) => item.id !== proofItem.id));
        toast.info(`Artwork Proof #${proofItem.id} deleted.`);
    };

    // ================= TABLE COLUMNS (minWidth >= 150px for Horizontal Scroll) =================
    const columns = [
        {
            key: "id",
            label: "Proof & Ref #",
            minWidth: 185,
            render: (val, item) => (
                <div className="artp_stack_cell">
                    <div className="artp_id_row">
                        <span className="sp_badge sp_badge_code">{val}</span>
                        <span className="sp_badge sp_badge_navy">{item.version || "v1"}</span>
                    </div>
                    <span className="artp_sub_meta">
                        {item.referenceType}: <strong>#{item.referenceId}</strong>
                    </span>
                </div>
            )
        },
        {
            key: "customerName",
            label: "Customer",
            minWidth: 210,
            render: (_, item) => (
                <div className="artp_stack_cell">
                    <strong className="artp_primary_txt">{item.customerName}</strong>
                    <span className="artp_sub_meta">{item.companyName || item.customerEmail}</span>
                </div>
            )
        },
        {
            key: "productName",
            label: "Product & Decoration",
            minWidth: 260,
            render: (_, item) => {
                const mockup = getArtworkFileInfo(item.proofMockupFiles?.[0]);
                const source = getArtworkFileInfo(item.customerArtworkFiles?.[0]);
                const thumbInfo = mockup?.isImage ? mockup : source?.isImage ? source : null;

                return (
                    <div className="artp_prod_cell">
                        {thumbInfo?.url ? (
                            <img
                                src={thumbInfo.url}
                                alt={item.productName}
                                className="crud_img_table_sm"
                                loading="lazy"
                            />
                        ) : (
                            <span className="artp_thumb_placeholder">
                                {renderArtworkIcon(source || mockup)}
                            </span>
                        )}
                        <div className="artp_stack_cell">
                            <strong className="artp_primary_txt">{item.productName}</strong>
                            <span className="artp_sub_meta">
                                {item.sku} &bull; {item.decorationMethod}
                            </span>
                        </div>
                    </div>
                );
            }
        },
        {
            key: "printDimensions",
            label: "Print Area & PMS",
            minWidth: 205,
            render: (val, item) => (
                <div className="artp_stack_cell">
                    <strong className="artp_dim_txt">{val || "Standard"}</strong>
                    <span className="artp_sub_meta">{item.pmsColors || "Full Colour / CMYK"}</span>
                </div>
            )
        },
        {
            key: "assignedDesigner",
            label: "Designer & Dates",
            minWidth: 185,
            render: (val, item) => (
                <div className="artp_stack_cell">
                    <strong className="artp_primary_txt">{val || "Unassigned"}</strong>
                    <span className="artp_sub_meta">
                        {item.approvedDate
                            ? `Approved: ${item.approvedDate}`
                            : item.proofSentDate
                                ? `Sent: ${item.proofSentDate}`
                                : `Received: ${item.submittedDate}`}
                    </span>
                </div>
            )
        },
        {
            key: "status",
            label: "Proof Status",
            minWidth: 165,
            render: (val) => <span className={getProofStatusBadge(val)}>{val}</span>
        }
    ];

    // ================= 3-COLUMN ADD / EDIT FORM FIELDS =================
    const formFields = [
        {
            name: "referenceType",
            label: "Reference Type",
            type: "select",
            required: "Reference type is required.",
            defaultValue: "Order",
            options: REFERENCE_TYPE_OPTIONS
        },
        {
            name: "referenceId",
            label: "Order / Quote ID",
            type: "text",
            required: "Order or Quote ID is required.",
            uppercase: true,
            placeholder: "e.g. SP-2026-8415 or QT-2026-501"
        },
        {
            name: "version",
            label: "Proof Revision",
            type: "text",
            required: "Version is required.",
            defaultValue: "v1",
            placeholder: "e.g. v1, v2, v3"
        },
        {
            name: "customerName",
            label: "Customer Name",
            type: "text",
            required: "Customer name is required.",
            placeholder: "e.g. Daniel Brooks"
        },
        {
            name: "companyName",
            label: "Company / Organisation",
            type: "text",
            placeholder: "e.g. Brisbane Corporate Events"
        },
        {
            name: "customerEmail",
            label: "Customer Email",
            type: "email",
            required: "Customer email is required.",
            placeholder: "client@company.com.au",
            validation: {
                pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Enter a valid email address."
                }
            }
        },
        {
            name: "productName",
            label: "Product Name",
            type: "text",
            required: "Product name is required.",
            placeholder: "e.g. Academy Womens Short Sleeve Polo",
            colSpan: 2
        },
        {
            name: "sku",
            label: "Product SKU",
            type: "text",
            required: "SKU is required.",
            uppercase: true,
            placeholder: "e.g. P510LS"
        },
        {
            name: "decorationMethod",
            label: "Decoration Method & Position",
            type: "text",
            required: "Decoration method is required.",
            placeholder: "e.g. Embroidery (Left Chest)"
        },
        {
            name: "printDimensions",
            label: "Print / Embroidery Dimensions",
            type: "text",
            placeholder: "e.g. 90mm W × 42mm H"
        },
        {
            name: "pmsColors",
            label: "PMS / Thread Colours",
            type: "text",
            placeholder: "e.g. PMS 289C, White, Metallic Gold"
        },
        {
            name: "assignedDesigner",
            label: "Assigned Designer",
            type: "select",
            required: "Please assign a designer.",
            defaultValue: "Artwork Desk",
            options: DESIGNER_OPTIONS
        },
        {
            name: "status",
            label: "Proof Status",
            type: "select",
            required: "Status is required.",
            defaultValue: "In Design",
            options: PROOF_STATUS_OPTIONS
        },
        {
            name: "submittedDate",
            label: "Artwork Received Date",
            type: "date",
            required: "Received date is required.",
            defaultValue: formatDDMMYYYY(new Date()),
            placeholder: "dd/mm/yyyy"
        },
        {
            name: "proofSentDate",
            label: "Proof Sent Date",
            type: "date",
            placeholder: "dd/mm/yyyy",
            minDateField: "submittedDate"
        },
        {
            name: "approvedDate",
            label: "Client Approval Date",
            type: "date",
            placeholder: "dd/mm/yyyy",
            minDateField: "submittedDate"
        },
        {
            name: "customerArtworkFiles",
            label: "Customer Source Artwork (.ai, .eps, .pdf, .png)",
            type: "custom",
            defaultValue: [],
            colSpan: "full",
            render: ({ value, onChange }) => (
                <ImageUploadCompo
                    isMultipleUpload={true}
                    imgType="customer-artwork"
                    acceptPdf={true}
                    acceptVector={true}
                    useAuthToken={false}
                    value={Array.isArray(value) ? value : []}
                    onChange={(files) => onChange(files)}
                    helperLabel="Upload customer-supplied logo or vector file"
                />
            )
        },
        {
            name: "proofMockupFiles",
            label: "Admin Digital Proof Mockup (.pdf, .png, .jpg)",
            type: "custom",
            defaultValue: [],
            colSpan: "full",
            customValidate: (val, allValues) => {
                if (
                    ["Proof Sent", "Approved"].includes(allValues?.status) &&
                    (!Array.isArray(val) || val.length === 0)
                ) {
                    return `Upload at least one digital proof mockup before marking as "${allValues.status}".`;
                }
                return true;
            },
            render: ({ value, onChange }) => (
                <ImageUploadCompo
                    isMultipleUpload={true}
                    imgType="digital-proof"
                    acceptPdf={true}
                    acceptVector={false}
                    useAuthToken={false}
                    value={Array.isArray(value) ? value : []}
                    onChange={(files) => onChange(files)}
                    helperLabel="Upload final digital proof sheet for client sign-off"
                />
            )
        },
        {
            name: "clientFeedback",
            label: "Client Feedback / Revision Notes",
            type: "textarea",
            rows: 2,
            placeholder: "Record client sign-off comments or requested logo adjustments...",
            colSpan: "full"
        },
        {
            name: "designerNotes",
            label: "Internal Pre-Press / Production Notes",
            type: "textarea",
            rows: 2,
            placeholder: "Stitch count, screen mesh, laser power, or placement notes...",
            colSpan: "full"
        },
        {
            name: "sendProofEmail",
            label: "Email digital proof link to customer for approval",
            type: "checkbox",
            defaultValue: true,
            colSpan: "full"
        }
    ];

    // ================= COMPLETE 3-COLUMN VIEW MODAL =================
    const renderFileList = (files, labelPrefix, proof) => {
        const list = Array.isArray(files) ? files : [];
        if (list.length === 0) {
            return <span className="artp_muted_txt">No files uploaded yet.</span>;
        }
        return (
            <div className="artp_files_list">
                {list.map((file, idx) => {
                    const artInfo = getArtworkFileInfo(file);
                    return (
                        <div key={idx} className="artp_file_bar">
                            <div className="artp_file_info">
                                {artInfo.isImage && artInfo.url ? (
                                    <img
                                        src={artInfo.url}
                                        alt={artInfo.name}
                                        className="artp_file_thumb"
                                    />
                                ) : (
                                    <span className="artp_file_ico_box">
                                        {renderArtworkIcon(artInfo)}
                                    </span>
                                )}
                                <span className="artp_file_name">{artInfo.name}</span>
                                <span className="sp_badge sp_badge_blue">{artInfo.ext}</span>
                            </div>
                            <div className="artp_file_actions">
                                <button
                                    type="button"
                                    className="artp_file_btn preview_btn"
                                    onClick={() =>
                                        setPreviewFile({
                                            ...artInfo,
                                            proofId: proof.id,
                                            referenceId: proof.referenceId,
                                            labelPrefix
                                        })
                                    }
                                >
                                    <FaEye />
                                    <span>Preview</span>
                                </button>
                                <button
                                    type="button"
                                    className="artp_file_btn download_btn"
                                    disabled={isDownloading}
                                    onClick={() => handleDownloadFile(artInfo)}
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
    };

    const viewFields = [
        {
            key: "id",
            label: "Proof ID & Revision",
            render: (val, item) => (
                <div className="artp_id_row">
                    <span className="sp_badge sp_badge_code">{val}</span>
                    <span className="sp_badge sp_badge_navy">{item.version || "v1"}</span>
                </div>
            )
        },
        {
            key: "referenceId",
            label: "Linked Reference",
            render: (val, item) => (
                <span className="sp_badge sp_badge_outline_navy">
                    {item.referenceType}: #{val}
                </span>
            )
        },
        {
            key: "status",
            label: "Proof Status",
            render: (val) => <span className={getProofStatusBadge(val)}>{val}</span>
        },
        {
            key: "customerName",
            label: "Customer & Organisation",
            render: (val, item) => (
                <div className="artp_view_stack">
                    <span>{val}</span>
                    {item.companyName && (
                        <small className="artp_view_sub">{item.companyName}</small>
                    )}
                </div>
            )
        },
        {
            key: "customerEmail",
            label: "Customer Email",
            render: (val) => (
                <a href={`mailto:${val}`} className="artp_contact_link">
                    {val}
                </a>
            )
        },
        { key: "assignedDesigner", label: "Assigned Designer" },
        { key: "productName", label: "Product Name", colSpan: 2 },
        {
            key: "sku",
            label: "SKU Code",
            render: (val) => <span className="sp_badge sp_badge_code">{val}</span>
        },
        {
            key: "decorationMethod",
            label: "Decoration Method",
            render: (val) => (
                <span className="artp_inline_ico">
                    <FaPalette /> {val}
                </span>
            )
        },
        {
            key: "printDimensions",
            label: "Print / Embroidery Dimensions",
            render: (val) => (
                <span className="artp_inline_ico">
                    <FaRulerCombined /> {val || "Standard"}
                </span>
            )
        },
        {
            key: "pmsColors",
            label: "PMS / Thread Colours",
            render: (val) => val || "Full Colour / CMYK"
        },
        { key: "submittedDate", label: "Artwork Received" },
        {
            key: "proofSentDate",
            label: "Proof Sent Date",
            render: (val) => val || "Not sent yet"
        },
        {
            key: "approvedDate",
            label: "Client Approval Date",
            render: (val) => val || "Awaiting sign-off"
        },
        {
            key: "customerArtworkFiles",
            label: "Customer Source Artwork Files",
            colSpan: "full",
            render: (val, item) => renderFileList(val, "Customer Source Artwork", item)
        },
        {
            key: "proofMockupFiles",
            label: "Admin Digital Proof Mockups",
            colSpan: "full",
            render: (val, item) => renderFileList(val, "Digital Proof Mockup", item)
        },
        {
            key: "clientFeedback",
            label: "Client Feedback / Revision Notes",
            colSpan: "full",
            render: (val) =>
                val ? (
                    <p className="artp_note_para">{val}</p>
                ) : (
                    <span className="artp_muted_txt">No client feedback recorded yet.</span>
                )
        },
        {
            key: "designerNotes",
            label: "Internal Pre-Press / Production Notes",
            colSpan: "full",
            render: (val) =>
                val ? (
                    <p className="artp_note_para">{val}</p>
                ) : (
                    <span className="artp_muted_txt">No internal notes recorded.</span>
                )
        }
    ];

    return (
        <div className="artwork_proofs_page">
            <ReusableCRUD
                entityName="Artwork Proof"
                entityPlural="Artwork Proofs"
                subtitle="Manage customer source logos, digital proof revisions, PMS colour specs, print dimensions, and client sign-off approvals."
                items={proofs}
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
                    "Awaiting Artwork",
                    "In Design",
                    "Proof Sent",
                    "Revision Requested",
                    "Approved",
                    "Rejected"
                ]}
                statusKey="status"
                searchKeys={[
                    "id",
                    "referenceId",
                    "customerName",
                    "companyName",
                    "customerEmail",
                    "productName",
                    "sku",
                    "decorationMethod",
                    "assignedDesigner"
                ]}
                externalSearch={globalSearch}
                getItemLabel={(item) =>
                    item ? `${item.id} (${item.referenceId} • ${item.version})` : "Artwork Proof"
                }
                onAdd={handleAddProof}
                onEdit={handleEditProof}
                onDelete={handleDeleteProof}
            />

            {/* ================= ARTWORK / PROOF PREVIEW & DOWNLOAD MODAL ================= */}
            <CustomModal
                isOpen={Boolean(previewFile)}
                onClose={() => setPreviewFile(null)}
                title={
                    previewFile
                        ? `${previewFile.labelPrefix} — ${previewFile.name}`
                        : "Artwork Preview"
                }
                headerSizeClassName="medium"
                bodyContent={
                    previewFile && (
                        <div className="artp_preview_modal">
                            <div className="artp_preview_meta_bar">
                                <span className="sp_badge sp_badge_code">
                                    {previewFile.proofId}
                                </span>
                                <span className="sp_badge sp_badge_outline_navy">
                                    Ref: #{previewFile.referenceId}
                                </span>
                                <span className="sp_badge sp_badge_blue">
                                    {previewFile.ext}
                                </span>
                            </div>

                            {previewFile.isImage && previewFile.url ? (
                                <div className="artp_preview_canvas">
                                    <img src={previewFile.url} alt={previewFile.name} />
                                </div>
                            ) : previewFile.isPdf && previewFile.url ? (
                                <div className="artp_preview_pdf_frame">
                                    <iframe
                                        src={previewFile.url}
                                        title={previewFile.name}
                                    />
                                </div>
                            ) : (
                                <div className="artp_preview_vector_box">
                                    <span className="vec_big_icon">
                                        {renderArtworkIcon(previewFile)}
                                    </span>
                                    <strong>{previewFile.name}</strong>
                                    <p>
                                        Vector files ({previewFile.ext}) cannot be rendered
                                        directly in the browser. Download the file below to open
                                        it in Adobe Illustrator or your pre-press software.
                                    </p>
                                </div>
                            )}
                        </div>
                    )
                }
                footerButtons={
                    <>
                        {previewFile?.url && (
                            <a
                                href={previewFile.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="artp_open_tab_link"
                            >
                                <FaExternalLinkAlt />
                                <span>Open in New Tab</span>
                            </a>
                        )}
                        <CustomButton
                            btnTitle="Download File"
                            btnStyle="btn_navy_filled"
                            btnSize="size_sm"
                            icon={<FaDownload />}
                            isLoading={isDownloading}
                            btnClick={() => handleDownloadFile(previewFile)}
                        />
                        <CustomButton
                            btnTitle="Close"
                            btnStyle="btn_white_outline"
                            btnSize="size_sm"
                            btnClick={() => setPreviewFile(null)}
                        />
                    </>
                }
            />
        </div>
    );
};