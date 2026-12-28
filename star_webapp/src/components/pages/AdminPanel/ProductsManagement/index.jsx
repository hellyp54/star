// src\components\pages\AdminPanel\ProductsManagement\index.jsx
import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { toast } from "react-toastify";
import { FaPlus, FaTrashAlt, FaTimes, FaFilePdf, FaCheck } from "react-icons/fa";
import ReusableCRUD from "../../../CustomCompos/ReusableCRUD";
import ImageUploadCompo from "../../../CustomCompos/ImageUploadCompo";
import { CATEGORY_DIRECTORY, STATIC_PRODUCTS } from "../../../../data/staticCatalog";
import "./productsManagement.scss";

const FALLBACK_IMG = "https://placehold.co/600x600/EEF3F8/0B1F3A?text=No+Image";

const PRESET_SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL", "One Size", "Qty"];

const PRODUCT_STATUS_OPTIONS = [
    { label: "Active", value: "Active" },
    { label: "Draft", value: "Draft" },
    { label: "Discontinued", value: "Discontinued" }
];

const CATEGORY_OPTIONS = Object.entries(CATEGORY_DIRECTORY)
    .filter(([slug]) => slug !== "all-products")
    .map(([slug, meta]) => ({
        label: meta.title,
        value: slug
    }));

const getSubCategoryOptions = (categorySlug) => {
    const subs = CATEGORY_DIRECTORY[categorySlug]?.subCategories || [];
    return subs.map((s) => ({ label: s.label, value: s.slug }));
};

const slugify = (text = "") =>
    String(text)
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

const getStatusBadgeClass = (status) => {
    const s = String(status || "").toLowerCase();
    if (s === "active") return "sp_badge sp_badge_green";
    if (s === "draft") return "sp_badge sp_badge_gold";
    if (s === "discontinued") return "sp_badge sp_badge_red";
    return "sp_badge sp_badge_gray";
};

const createPlainStockOption = (leadTime = "3–5 business days") => ({
    name: "Plain Stock (Unbranded)",
    undecorated: true,
    pricePerUnit: 0,
    setupFee: 0,
    leadTime,
    description: "Supplied plain without decoration."
});

/**
 * Interactive Size Picker (Preset Pills + Custom Size Adder)
 */
function SizesPickerField({ value = [], onChange }) {
    const [customSize, setCustomSize] = useState("");
    const selected = Array.isArray(value) ? value : [];

    const toggleSize = (sz) => {
        if (selected.includes(sz)) {
            onChange(selected.filter((item) => item !== sz));
        } else {
            onChange([...selected, sz]);
        }
    };

    const handleAddCustom = () => {
        const clean = customSize.trim();
        if (!clean) return;
        if (!selected.some((s) => s.toLowerCase() === clean.toLowerCase())) {
            onChange([...selected, clean]);
        }
        setCustomSize("");
    };

    const customOnly = selected.filter((s) => !PRESET_SIZES.includes(s));

    return (
        <div className="prod_sizes_picker">
            <div className="preset_pills_row">
                {PRESET_SIZES.map((sz) => {
                    const isActive = selected.includes(sz);
                    return (
                        <button
                            key={sz}
                            type="button"
                            className={`size_toggle_pill ${isActive ? "active" : ""}`}
                            onClick={() => toggleSize(sz)}
                        >
                            {isActive && <FaCheck />}
                            <span>{sz}</span>
                        </button>
                    );
                })}
            </div>

            {customOnly.length > 0 && (
                <div className="custom_chips_row">
                    {customOnly.map((sz) => (
                        <span key={sz} className="removable_chip">
                            <span>{sz}</span>
                            <button
                                type="button"
                                onClick={() => toggleSize(sz)}
                                aria-label={`Remove size ${sz}`}
                            >
                                <FaTimes />
                            </button>
                        </span>
                    ))}
                </div>
            )}

            <div className="inline_add_row">
                <input
                    type="text"
                    placeholder="Add custom size (e.g. 6, 8, 10, 750ml)"
                    value={customSize}
                    onChange={(e) => setCustomSize(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddCustom();
                        }
                    }}
                />
                <button type="button" className="inline_add_btn" onClick={handleAddCustom}>
                    <FaPlus /> Add Size
                </button>
            </div>
        </div>
    );
}

/**
 * Interactive Product Tags Chip Input
 */
function TagsChipField({ value = [], onChange }) {
    const [tagInput, setTagInput] = useState("");
    const tags = Array.isArray(value) ? value : [];

    const handleAddTag = () => {
        const clean = tagInput.trim();
        if (!clean) return;
        if (!tags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
            onChange([...tags, clean]);
        }
        setTagInput("");
    };

    const handleRemoveTag = (tagToRemove) => {
        onChange(tags.filter((t) => t !== tagToRemove));
    };

    return (
        <div className="prod_tags_picker">
            {tags.length > 0 && (
                <div className="custom_chips_row">
                    {tags.map((tag) => (
                        <span key={tag} className="removable_chip tag_variant">
                            <span>{tag}</span>
                            <button
                                type="button"
                                onClick={() => handleRemoveTag(tag)}
                                aria-label={`Remove tag ${tag}`}
                            >
                                <FaTimes />
                            </button>
                        </span>
                    ))}
                </div>
            )}

            <div className="inline_add_row">
                <input
                    type="text"
                    placeholder="Type a tag and press Enter (e.g. Eco-Friendly, Corporate, Best Seller)"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddTag();
                        }
                    }}
                />
                <button type="button" className="inline_add_btn" onClick={handleAddTag}>
                    <FaPlus /> Add Tag
                </button>
            </div>
        </div>
    );
}

/**
 * Converts a catalog product into the Admin CRUD row/form shape
 */
const hydrateProductRecord = (item) => {
    const specsArray = Array.isArray(item.specifications)
        ? item.specifications
        : Object.entries(item.specifications || {}).map(([label, value]) => ({
            label,
            value: String(value)
        }));

    const colorVariants =
        Array.isArray(item.colorVariants) && item.colorVariants.length > 0
            ? item.colorVariants
            : (item.colors || []).map((hex, i) => ({
                name: `Colour ${i + 1}`,
                hex,
                image: item.image || ""
            }));

    const pricingTiers =
        Array.isArray(item.pricingTiers) && item.pricingTiers.length > 0
            ? item.pricingTiers
            : [{ qty: item.moq || 1, price: item.startingPrice || 0 }];

    const basePlainOption = createPlainStockOption(item.leadTime || "3–5 business days");

    let decorationOptions = [];
    if (Array.isArray(item.decorationOptions) && item.decorationOptions.length > 0) {
        const hasPlain = item.decorationOptions.some((d) => d.undecorated);
        decorationOptions = hasPlain
            ? item.decorationOptions
            : [basePlainOption, ...item.decorationOptions];
    } else {
        decorationOptions = [
            basePlainOption,
            ...(item.brandingOptions || []).map((opt) => ({
                name: opt,
                undecorated: false,
                pricePerUnit: 2.5,
                setupFee: 55,
                leadTime: item.leadTime || "7–10 business days",
                description: `Includes 1-position ${opt}.`
            }))
        ];
    }

    const categoryTitle = CATEGORY_DIRECTORY[item.categorySlug]?.title || item.categorySlug;
    const defaultTags = [categoryTitle, item.subCategoryLabel, item.badge].filter(Boolean);

    const productTags =
        Array.isArray(item.productTags) && item.productTags.length > 0
            ? item.productTags.map((t) => (typeof t === "string" ? t : t.label)).filter(Boolean)
            : defaultTags;

    return {
        id: item.id,
        sku: item.sku || "",
        name: item.name || "",
        slug: item.slug || slugify(item.name),
        categorySlug: item.categorySlug || "clothing",
        subCategorySlug: item.subCategorySlug || "",
        subCategoryLabel: item.subCategoryLabel || "",
        supplierName: item.supplierName || "Star Promotions",
        badge: item.badge || "",
        status: item.status || "Active",
        startingPrice: Number(item.startingPrice || 0),
        moq: Number(item.moq || 1),
        leadTime: item.leadTime || "5–7 business days",
        sizes: Array.isArray(item.sizes) && item.sizes.length > 0 ? item.sizes : ["Qty"],
        productTags,
        decorationOptions,
        artworkSpecFiles: Array.isArray(item.artworkSpecFiles) ? item.artworkSpecFiles : [],
        samplePriceText:
            item.samplePriceText || "Available at unit cost + express freight",
        priceDisclaimer:
            item.priceDisclaimer || "All prices shown in AUD excluding GST.",
        description: item.description || "",
        image: item.image || FALLBACK_IMG,
        heroImageFiles: item.image ? [{ url: item.image, name: `${item.sku}-hero.jpg` }] : [],
        galleryFiles: (item.gallery || []).map((url, idx) => ({
            url,
            name: `${item.sku}-gallery-${idx + 1}.jpg`
        })),
        colorVariants,
        pricingTiers,
        specifications: specsArray
    };
};

/**
 * Converts form fields into a clean backend-ready API payload
 */
const buildApiProductPayload = (data) => {
    const payload = {};

    if (data.name !== undefined) {
        payload.name = data.name;
        payload.slug = slugify(data.name);
    }
    if (data.sku !== undefined) payload.sku = data.sku;
    if (data.categorySlug !== undefined) payload.categorySlug = data.categorySlug;
    if (data.subCategorySlug !== undefined) {
        payload.subCategorySlug = data.subCategorySlug;
        const matchedSub = getSubCategoryOptions(data.categorySlug).find(
            (s) => s.value === data.subCategorySlug
        );
        payload.subCategoryLabel = matchedSub?.label || data.subCategorySlug;
    }
    if (data.supplierName !== undefined) payload.supplierName = data.supplierName;
    if (data.badge !== undefined) payload.badge = data.badge;
    if (data.status !== undefined) payload.status = data.status;
    if (data.startingPrice !== undefined) payload.startingPrice = Number(data.startingPrice);
    if (data.moq !== undefined) payload.moq = Number(data.moq);
    if (data.leadTime !== undefined) payload.leadTime = data.leadTime;
    if (data.sizes !== undefined) {
        payload.sizes = (Array.isArray(data.sizes) ? data.sizes : []).filter(Boolean);
    }
    if (data.productTags !== undefined) {
        payload.productTags = (Array.isArray(data.productTags) ? data.productTags : []).filter(
            Boolean
        );
    }
    if (data.decorationOptions !== undefined) {
        payload.decorationOptions = (data.decorationOptions || [])
            .filter((d) => d.name?.trim())
            .map((d) => ({
                name: d.name.trim(),
                undecorated: Boolean(d.undecorated),
                pricePerUnit: d.undecorated ? 0 : Number(d.pricePerUnit || 0),
                setupFee: d.undecorated ? 0 : Number(d.setupFee || 0),
                leadTime: (d.leadTime || "").trim(),
                description: (d.description || "").trim()
            }));
        payload.brandingOptions = payload.decorationOptions
            .filter((d) => !d.undecorated)
            .map((d) => d.name);
    }
    if (data.artworkSpecFiles !== undefined) {
        payload.artworkSpecFiles = (data.artworkSpecFiles || []).filter((f) => f?.url || f?.name);
    }
    if (data.samplePriceText !== undefined) payload.samplePriceText = data.samplePriceText;
    if (data.priceDisclaimer !== undefined) payload.priceDisclaimer = data.priceDisclaimer;
    if (data.description !== undefined) payload.description = data.description;
    if (data.heroImageFiles !== undefined) {
        payload.image = data.heroImageFiles?.[0]?.url || FALLBACK_IMG;
    }
    if (data.galleryFiles !== undefined) {
        payload.gallery = (data.galleryFiles || []).map((f) => f.url).filter(Boolean);
    }
    if (data.colorVariants !== undefined) {
        payload.colorVariants = (data.colorVariants || [])
            .filter((c) => c.name?.trim())
            .map((c) => ({
                name: c.name.trim(),
                hex: c.hex || "#0B1F3A",
                image: (c.image || "").trim()
            }));
        payload.colors = payload.colorVariants.map((c) => c.hex);
    }
    if (data.pricingTiers !== undefined) {
        payload.pricingTiers = (data.pricingTiers || [])
            .filter((t) => Number(t.qty) > 0 && Number(t.price) > 0)
            .map((t) => ({ qty: Number(t.qty), price: Number(t.price) }))
            .sort((a, b) => a.qty - b.qty);
    }
    if (data.specifications !== undefined) {
        payload.specifications = (data.specifications || [])
            .filter((s) => s.label?.trim() && s.value?.trim())
            .map((s) => ({ label: s.label.trim(), value: s.value.trim() }));
    }

    return payload;
};

export default function ProductsManagement() {
    const { globalSearch = "" } = useOutletContext() || {};
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // ================= GET ALL PRODUCTS =================
    const fetchProducts = async () => {
        setIsLoading(true);
        try {
            /**
             * REPLACE WITH YOUR GET API CALL:
             * const { data } = await apiToken.get("/admin/products");
             * setProducts((data.payload || []).map(hydrateProductRecord));
             */
            console.log("[PRODUCTS GET] Fetching all products...");
            setProducts(STATIC_PRODUCTS.map(hydrateProductRecord));
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    // ================= ADD PRODUCT (POST) =================
    const handleAddProduct = async (formValues) => {
        const addPayload = buildApiProductPayload(formValues);
        console.log("[PRODUCTS ADD PAYLOAD (POST)]:", addPayload);

        /**
         * REPLACE WITH YOUR POST API CALL:
         * const { data } = await apiToken.post("/admin/products", addPayload);
         */
        const createdRecord = hydrateProductRecord({
            ...addPayload,
            id: `prod-${Date.now()}`
        });

        setProducts((prev) => [createdRecord, ...prev]);
        toast.success(`Product "${createdRecord.name}" (${createdRecord.sku}) created!`);
    };

    // ================= EDIT PRODUCT (PATCH / CHANGED FIELDS ONLY) =================
    const handleEditProduct = async (productId, changedFormFields, fullNormalized) => {
        const changedApiPayload = buildApiProductPayload({
            ...changedFormFields,
            ...(changedFormFields.subCategorySlug && !changedFormFields.categorySlug
                ? { categorySlug: fullNormalized.categorySlug }
                : {})
        });

        const editPayload = {
            id: productId,
            ...changedApiPayload
        };

        console.log("[PRODUCTS EDIT PAYLOAD (Changed Fields Only)]:", editPayload);

        /**
         * REPLACE WITH YOUR PATCH/PUT API CALL:
         * await apiToken.patch(`/admin/products/${productId}`, changedApiPayload);
         */
        setProducts((prev) =>
            prev.map((item) =>
                item.id === productId
                    ? { ...item, ...changedFormFields, ...changedApiPayload }
                    : item
            )
        );
        toast.success("Product updated successfully!");
    };

    // ================= DELETE PRODUCT =================
    const handleDeleteProduct = async (productItem) => {
        const deletePayload = { id: productItem.id, sku: productItem.sku };
        console.log("[PRODUCTS DELETE PAYLOAD]:", deletePayload);

        /**
         * REPLACE WITH YOUR DELETE API CALL:
         * await apiToken.delete(`/admin/products/${productItem.id}`);
         */
        setProducts((prev) => prev.filter((item) => item.id !== productItem.id));
        toast.info(`Product "${productItem.name}" deleted.`);
    };

    // ================= TABLE COLUMNS =================
    const columns = [
        {
            key: "name",
            label: "Product",
            minWidth: 270,
            render: (_, item) => (
                <div className="prod_identity_cell">
                    <img
                        src={item.image || FALLBACK_IMG}
                        alt={item.name}
                        className="crud_img_table_md"
                        loading="lazy"
                    />
                    <div className="prod_identity_meta">
                        <strong className="prod_name_txt">{item.name}</strong>
                        <div className="prod_sub_badges">
                            <span className="sp_badge sp_badge_code">{item.sku}</span>
                            {item.badge && (
                                <span className="sp_badge sp_badge_gold">{item.badge}</span>
                            )}
                        </div>
                    </div>
                </div>
            )
        },
        {
            key: "categorySlug",
            label: "Category",
            minWidth: 185,
            render: (val, item) => (
                <div className="prod_cat_cell">
                    <span className="sp_badge sp_badge_blue">
                        {CATEGORY_DIRECTORY[val]?.title || val}
                    </span>
                    <span className="prod_subcat_txt">
                        {item.subCategoryLabel || item.subCategorySlug || "—"}
                    </span>
                </div>
            )
        },
        {
            key: "supplierName",
            label: "Supplier",
            minWidth: 160
        },
        {
            key: "startingPrice",
            label: "Price & MOQ",
            minWidth: 155,
            render: (val, item) => (
                <div className="prod_price_cell">
                    <strong>${Number(val || 0).toFixed(2)}</strong>
                    <span>
                        Min. {item.moq} {item.moq === 1 ? "pc" : "units"}
                    </span>
                </div>
            )
        },
        {
            key: "decorationOptions",
            label: "Decorations",
            minWidth: 180,
            render: (val) => {
                const list = Array.isArray(val) ? val : [];
                const brandedCount = list.filter((d) => !d.undecorated).length;
                return brandedCount > 0 ? (
                    <span className="sp_badge sp_badge_outline_navy">
                        Plain + {brandedCount} Branded
                    </span>
                ) : (
                    <span className="sp_badge sp_badge_gray">Plain Stock Only</span>
                );
            }
        },
        {
            key: "colorVariants",
            label: "Colours & Tiers",
            minWidth: 175,
            render: (val, item) => {
                const colours = Array.isArray(val) ? val : [];
                return (
                    <div className="prod_variants_cell">
                        <div className="swatch_cluster">
                            {colours.slice(0, 5).map((c, idx) => (
                                <span
                                    key={`${item.id}-sw-${idx}`}
                                    className="mini_swatch"
                                    style={{ backgroundColor: c.hex }}
                                    title={c.name}
                                />
                            ))}
                            {colours.length > 5 && (
                                <small className="more_swatch">+{colours.length - 5}</small>
                            )}
                        </div>
                        <span className="tiers_count_txt">
                            {(item.pricingTiers || []).length} price breaks
                        </span>
                    </div>
                );
            }
        },
        {
            key: "status",
            label: "Status",
            minWidth: 130,
            render: (val) => <span className={getStatusBadgeClass(val)}>{val}</span>
        }
    ];

    // ================= 3-COLUMN ADD / EDIT FORM FIELDS =================
    const formFields = [
        {
            name: "name",
            label: "Product Name",
            type: "text",
            required: "Product name is required.",
            placeholder: "e.g. Academy Womens Short Sleeve Polo",
            colSpan: 2,
            validation: {
                minLength: { value: 3, message: "Minimum 3 characters required." }
            }
        },
        {
            name: "sku",
            label: "SKU Code",
            type: "text",
            required: "SKU code is required.",
            uppercase: true,
            placeholder: "e.g. P510LS",
            validation: {
                pattern: {
                    value: /^[A-Za-z0-9_-]{2,24}$/,
                    message: "Use 2–24 alphanumeric characters (no spaces)."
                }
            }
        },
        {
            name: "categorySlug",
            label: "Category",
            type: "select",
            required: "Category is required.",
            defaultValue: "clothing",
            options: CATEGORY_OPTIONS,
            onAfterChange: (nextCategory, setValue) => {
                const firstSub = getSubCategoryOptions(nextCategory)[0]?.value || "";
                setValue("subCategorySlug", firstSub, { shouldValidate: true });
            }
        },
        {
            name: "subCategorySlug",
            label: "Sub-Category",
            type: "select",
            required: "Sub-category is required.",
            defaultValue: "polo-shirts",
            options: (vals) => getSubCategoryOptions(vals?.categorySlug || "clothing")
        },
        {
            name: "supplierName",
            label: "Supplier / Brand",
            type: "text",
            required: "Supplier name is required.",
            placeholder: "e.g. Biz Collection"
        },
        {
            name: "startingPrice",
            label: "Plain Stock Starting Price (AUD)",
            type: "number",
            step: "0.01",
            min: 0.01,
            required: "Starting price is required.",
            placeholder: "e.g. 24.28",
            validation: {
                min: { value: 0.01, message: "Price must be greater than 0." }
            }
        },
        {
            name: "moq",
            label: "Minimum Order Qty (MOQ)",
            type: "number",
            min: 1,
            required: "MOQ is required.",
            defaultValue: 1,
            validation: {
                min: { value: 1, message: "MOQ must be at least 1." }
            }
        },
        {
            name: "leadTime",
            label: "Plain Stock Lead Time",
            type: "text",
            required: "Lead time is required.",
            defaultValue: "5–7 business days",
            placeholder: "e.g. 5–7 business days"
        },
        {
            name: "badge",
            label: "Highlight Badge",
            type: "text",
            placeholder: "e.g. BIZ COOL™, Featured, Anti-Theft"
        },
        {
            name: "samplePriceText",
            label: "Sample Request Info",
            type: "text",
            defaultValue: "Available at unit cost + express freight",
            placeholder: "e.g. Available at unit cost + express freight"
        },
        {
            name: "status",
            label: "Status",
            type: "select",
            required: "Status is required.",
            defaultValue: "Active",
            options: PRODUCT_STATUS_OPTIONS
        },
        {
            name: "priceDisclaimer",
            label: "Price Disclaimer",
            type: "text",
            colSpan: "full",
            defaultValue: "All prices shown in AUD excluding GST.",
            placeholder: "e.g. All prices shown in AUD excluding GST."
        },
        {
            name: "sizes",
            label: "Available Sizes",
            type: "custom",
            required: "Select at least one size (or 'Qty').",
            defaultValue: ["S", "M", "L", "XL"],
            colSpan: "full",
            customValidate: (val) =>
                Array.isArray(val) && val.length > 0
                    ? true
                    : "Please select or add at least one size option.",
            render: ({ value, onChange }) => (
                <SizesPickerField value={value} onChange={onChange} />
            )
        },
        {
            name: "productTags",
            label: "Product Tags",
            type: "custom",
            defaultValue: [],
            colSpan: "full",
            render: ({ value, onChange }) => (
                <TagsChipField value={value} onChange={onChange} />
            )
        },
        {
            name: "description",
            label: "Product Overview & Description",
            type: "textarea",
            rows: 3,
            required: "Product description is required.",
            placeholder: "Describe fabric/material, branding canvas, and key features...",
            colSpan: "full",
            validation: {
                minLength: { value: 15, message: "Description must be at least 15 characters." }
            }
        },
        {
            name: "heroImageFiles",
            label: "Primary Hero Image",
            type: "custom",
            required: "Primary product image is required.",
            defaultValue: [],
            colSpan: 1,
            customValidate: (val) =>
                Array.isArray(val) && val.length > 0
                    ? true
                    : "Please upload a primary product image.",
            render: ({ value, onChange }) => (
                <ImageUploadCompo
                    isMultipleUpload={false}
                    imgType="product"
                    acceptPdf={false}
                    acceptVector={false}
                    useAuthToken={false}
                    value={Array.isArray(value) ? value : []}
                    onChange={(files) => onChange(files)}
                    helperLabel="Upload main product image"
                />
            )
        },
        {
            name: "galleryFiles",
            label: "Additional Gallery Images",
            type: "custom",
            defaultValue: [],
            colSpan: 2,
            render: ({ value, onChange }) => (
                <ImageUploadCompo
                    isMultipleUpload={true}
                    imgType="product-gallery"
                    acceptPdf={false}
                    acceptVector={false}
                    useAuthToken={false}
                    value={Array.isArray(value) ? value : []}
                    onChange={(files) => onChange(files)}
                    helperLabel="Upload extra gallery angles (multiple allowed)"
                />
            )
        },
        {
            name: "pricingTiers",
            label: "Plain Stock Wholesale Price Breaks",
            type: "custom",
            required: "Add at least one price break.",
            defaultValue: [{ qty: 25, price: 25.0 }],
            colSpan: "full",
            customValidate: (val) => {
                if (!Array.isArray(val) || val.length === 0) {
                    return "Add at least one wholesale price tier.";
                }
                const hasInvalid = val.some(
                    (t) => !t.qty || Number(t.qty) <= 0 || !t.price || Number(t.price) <= 0
                );
                return hasInvalid
                    ? "Every price break needs a valid Qty (> 0) and Price (> 0)."
                    : true;
            },
            render: ({ value, onChange }) => {
                const rows = Array.isArray(value) ? value : [];
                const updateRow = (idx, key, nextVal) => {
                    onChange(rows.map((r, i) => (i === idx ? { ...r, [key]: nextVal } : r)));
                };
                const addRow = () => onChange([...rows, { qty: "", price: "" }]);
                const removeRow = (idx) => onChange(rows.filter((_, i) => i !== idx));

                return (
                    <div className="prod_repeater_box">
                        {rows.map((row, idx) => (
                            <div key={idx} className="repeater_row cols_tier">
                                <div className="rep_input_col">
                                    <span className="rep_field_lbl">Min. Quantity</span>
                                    <input
                                        type="number"
                                        min="1"
                                        placeholder="e.g. 50"
                                        value={row.qty}
                                        onChange={(e) => updateRow(idx, "qty", e.target.value)}
                                    />
                                </div>
                                <div className="rep_input_col">
                                    <span className="rep_field_lbl">Unit Price (AUD)</span>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0.01"
                                        placeholder="e.g. 21.50"
                                        value={row.price}
                                        onChange={(e) => updateRow(idx, "price", e.target.value)}
                                    />
                                </div>
                                <button
                                    type="button"
                                    className="repeater_del_btn"
                                    onClick={() => removeRow(idx)}
                                    disabled={rows.length <= 1}
                                    aria-label="Remove tier"
                                >
                                    <FaTrashAlt />
                                </button>
                            </div>
                        ))}
                        <button type="button" className="repeater_add_btn" onClick={addRow}>
                            <FaPlus /> Add Price Break
                        </button>
                    </div>
                );
            }
        },
        {
            name: "decorationOptions",
            label: "Decoration Pricing Per Position & Artwork (Includes Plain Stock)",
            type: "custom",
            defaultValue: [
                createPlainStockOption("3–5 business days"),
                {
                    name: "Embroidery (Left Chest)",
                    undecorated: false,
                    pricePerUnit: 2.5,
                    setupFee: 55,
                    leadTime: "7–10 business days",
                    description: "Includes 1-position embroidery."
                }
            ],
            colSpan: "full",
            customValidate: (val) => {
                const list = Array.isArray(val) ? val : [];
                const hasInvalid = list.some(
                    (d) =>
                        !d.undecorated &&
                        d.name?.trim() &&
                        (Number(d.pricePerUnit) < 0 || Number(d.setupFee) < 0)
                );
                return hasInvalid
                    ? "Decoration price per unit and setup fee cannot be negative."
                    : true;
            },
            render: ({ value, onChange }) => {
                const rows = Array.isArray(value) ? value : [];
                const updateRow = (idx, key, nextVal) => {
                    onChange(rows.map((r, i) => (i === idx ? { ...r, [key]: nextVal } : r)));
                };
                const addRow = () =>
                    onChange([
                        ...rows,
                        {
                            name: "",
                            undecorated: false,
                            pricePerUnit: "",
                            setupFee: 55,
                            leadTime: "7–10 business days",
                            description: ""
                        }
                    ]);
                const removeRow = (idx) => onChange(rows.filter((_, i) => i !== idx));

                return (
                    <div className="prod_repeater_box">
                        {rows.map((row, idx) => {
                            const isPlain = Boolean(row.undecorated);
                            return (
                                <div
                                    key={idx}
                                    className={`repeater_row cols_decoration ${isPlain ? "is_plain_row" : ""
                                        }`}
                                >
                                    {isPlain && (
                                        <div className="plain_row_tag_bar">
                                            <span className="sp_badge sp_badge_green">
                                                Plain Stock (Base Option)
                                            </span>
                                            <small>
                                                Matches &ldquo;Plain Stock (Unbranded)&rdquo; on
                                                Product Detail Page
                                            </small>
                                        </div>
                                    )}
                                    <div className="rep_input_col">
                                        <span className="rep_field_lbl">
                                            Branding Method / Position
                                        </span>
                                        <input
                                            type="text"
                                            placeholder="e.g. Embroidery (Left Chest)"
                                            value={row.name}
                                            onChange={(e) => updateRow(idx, "name", e.target.value)}
                                        />
                                    </div>
                                    <div className="rep_input_col">
                                        <span className="rep_field_lbl">
                                            Extra Cost / Unit (AUD)
                                        </span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            disabled={isPlain}
                                            placeholder="e.g. 2.50"
                                            value={isPlain ? 0 : row.pricePerUnit}
                                            onChange={(e) =>
                                                updateRow(idx, "pricePerUnit", e.target.value)
                                            }
                                        />
                                    </div>
                                    <div className="rep_input_col">
                                        <span className="rep_field_lbl">Setup Fee (AUD)</span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            disabled={isPlain}
                                            placeholder="e.g. 55.00"
                                            value={isPlain ? 0 : row.setupFee}
                                            onChange={(e) =>
                                                updateRow(idx, "setupFee", e.target.value)
                                            }
                                        />
                                    </div>
                                    <div className="rep_input_col">
                                        <span className="rep_field_lbl">Lead Time</span>
                                        <input
                                            type="text"
                                            placeholder="e.g. 7–10 business days"
                                            value={row.leadTime || ""}
                                            onChange={(e) =>
                                                updateRow(idx, "leadTime", e.target.value)
                                            }
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        className="repeater_del_btn"
                                        onClick={() => removeRow(idx)}
                                        disabled={isPlain}
                                        title={
                                            isPlain
                                                ? "Plain Stock is the base option"
                                                : "Remove decoration option"
                                        }
                                        aria-label="Remove decoration option"
                                    >
                                        <FaTrashAlt />
                                    </button>
                                    <div className="rep_input_col dec_desc_input">
                                        <span className="rep_field_lbl">
                                            Decoration Notes / Print Area Description (Optional)
                                        </span>
                                        <input
                                            type="text"
                                            placeholder="e.g. Includes 1-position embroidery on left chest"
                                            value={row.description || ""}
                                            onChange={(e) =>
                                                updateRow(idx, "description", e.target.value)
                                            }
                                        />
                                    </div>
                                </div>
                            );
                        })}
                        <button type="button" className="repeater_add_btn" onClick={addRow}>
                            <FaPlus /> Add Decoration Option
                        </button>
                    </div>
                );
            }
        },
        {
            name: "artworkSpecFiles",
            label: "Line Art / Artwork Spec Template (Optional PDF / Vector)",
            type: "custom",
            defaultValue: [],
            colSpan: "full",
            render: ({ value, onChange }) => (
                <ImageUploadCompo
                    isMultipleUpload={false}
                    imgType="artwork-spec"
                    acceptPdf={true}
                    acceptVector={true}
                    useAuthToken={false}
                    value={Array.isArray(value) ? value : []}
                    onChange={(files) => onChange(files)}
                    helperLabel="Upload downloadable line art / spec sheet (.pdf, .ai, .eps)"
                />
            )
        },
        {
            name: "colorVariants",
            label: "Colour Variants",
            type: "custom",
            defaultValue: [{ name: "Navy", hex: "#0B1F3A", image: "" }],
            colSpan: "full",
            render: ({ value, onChange }) => {
                const rows = Array.isArray(value) ? value : [];
                const updateRow = (idx, key, nextVal) => {
                    onChange(rows.map((r, i) => (i === idx ? { ...r, [key]: nextVal } : r)));
                };
                const addRow = () =>
                    onChange([...rows, { name: "", hex: "#0B1F3A", image: "" }]);
                const removeRow = (idx) => onChange(rows.filter((_, i) => i !== idx));

                return (
                    <div className="prod_repeater_box">
                        {rows.map((row, idx) => (
                            <div key={idx} className="repeater_row cols_color">
                                <div className="rep_input_col">
                                    <span className="rep_field_lbl">Colour Name</span>
                                    <input
                                        type="text"
                                        placeholder="e.g. Navy"
                                        value={row.name}
                                        onChange={(e) => updateRow(idx, "name", e.target.value)}
                                    />
                                </div>
                                <div className="rep_input_col">
                                    <span className="rep_field_lbl">Swatch Hex Code</span>
                                    <div className="hex_picker_wrap">
                                        <input
                                            type="color"
                                            className="color_native_input"
                                            value={row.hex || "#0B1F3A"}
                                            onChange={(e) => updateRow(idx, "hex", e.target.value)}
                                            aria-label="Pick colour"
                                        />
                                        <input
                                            type="text"
                                            placeholder="#0B1F3A"
                                            value={row.hex}
                                            onChange={(e) => updateRow(idx, "hex", e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="rep_input_col">
                                    <span className="rep_field_lbl">
                                        Variant Image URL (Optional)
                                    </span>
                                    <input
                                        type="text"
                                        placeholder="https://..."
                                        value={row.image || ""}
                                        onChange={(e) => updateRow(idx, "image", e.target.value)}
                                    />
                                </div>
                                <button
                                    type="button"
                                    className="repeater_del_btn"
                                    onClick={() => removeRow(idx)}
                                    aria-label="Remove colour"
                                >
                                    <FaTrashAlt />
                                </button>
                            </div>
                        ))}
                        <button type="button" className="repeater_add_btn" onClick={addRow}>
                            <FaPlus /> Add Colour Variant
                        </button>
                    </div>
                );
            }
        },
        {
            name: "specifications",
            label: "Product Specifications",
            type: "custom",
            defaultValue: [{ label: "Material", value: "" }],
            colSpan: "full",
            render: ({ value, onChange }) => {
                const rows = Array.isArray(value) ? value : [];
                const updateRow = (idx, key, nextVal) => {
                    onChange(rows.map((r, i) => (i === idx ? { ...r, [key]: nextVal } : r)));
                };
                const addRow = () => onChange([...rows, { label: "", value: "" }]);
                const removeRow = (idx) => onChange(rows.filter((_, i) => i !== idx));

                return (
                    <div className="prod_repeater_box">
                        {rows.map((row, idx) => (
                            <div key={idx} className="repeater_row cols_spec">
                                <div className="rep_input_col">
                                    <span className="rep_field_lbl">Specification Label</span>
                                    <input
                                        type="text"
                                        placeholder="e.g. Material"
                                        value={row.label}
                                        onChange={(e) => updateRow(idx, "label", e.target.value)}
                                    />
                                </div>
                                <div className="rep_input_col">
                                    <span className="rep_field_lbl">Specification Value</span>
                                    <input
                                        type="text"
                                        placeholder="e.g. 100% Combed Cotton (190 GSM)"
                                        value={row.value}
                                        onChange={(e) => updateRow(idx, "value", e.target.value)}
                                    />
                                </div>
                                <button
                                    type="button"
                                    className="repeater_del_btn"
                                    onClick={() => removeRow(idx)}
                                    aria-label="Remove specification"
                                >
                                    <FaTrashAlt />
                                </button>
                            </div>
                        ))}
                        <button type="button" className="repeater_add_btn" onClick={addRow}>
                            <FaPlus /> Add Specification
                        </button>
                    </div>
                );
            }
        }
    ];

    // ================= COMPLETE 3-COLUMN VIEW DETAILS MODAL =================
    const viewFields = [
        {
            key: "image",
            label: "Product Media (Hero & Gallery)",
            colSpan: "full",
            render: (val, item) => (
                <div className="prod_view_media_wrap">
                    <img
                        src={val || FALLBACK_IMG}
                        alt={item.name}
                        className="crud_img_view_md"
                    />
                    {Array.isArray(item.galleryFiles) && item.galleryFiles.length > 0 && (
                        <div className="prod_view_gallery_strip">
                            {item.galleryFiles.map((g, idx) => (
                                <img
                                    key={idx}
                                    src={g.url}
                                    alt={`${item.name} gallery ${idx + 1}`}
                                    className="crud_img_table_md"
                                />
                            ))}
                        </div>
                    )}
                </div>
            )
        },
        {
            key: "id",
            label: "Product ID",
            render: (val) => <span className="sp_badge sp_badge_gray">{val}</span>
        },
        {
            key: "sku",
            label: "SKU Code",
            render: (val) => <span className="sp_badge sp_badge_code">{val}</span>
        },
        {
            key: "status",
            label: "Status",
            render: (val) => <span className={getStatusBadgeClass(val)}>{val}</span>
        },
        { key: "name", label: "Product Name", colSpan: 2 },
        {
            key: "badge",
            label: "Highlight Badge",
            render: (val) =>
                val ? <span className="sp_badge sp_badge_gold">{val}</span> : "—"
        },
        { key: "slug", label: "URL Slug", colSpan: 2 },
        { key: "supplierName", label: "Supplier / Brand" },
        {
            key: "categorySlug",
            label: "Category & Sub-Category",
            render: (val, item) => (
                <span className="sp_badge sp_badge_blue">
                    {CATEGORY_DIRECTORY[val]?.title || val}
                    {item.subCategoryLabel ? ` › ${item.subCategoryLabel}` : ""}
                </span>
            )
        },
        {
            key: "startingPrice",
            label: "Plain Stock Starting Price",
            render: (val) => `$${Number(val || 0).toFixed(2)} AUD`
        },
        {
            key: "moq",
            label: "Min. Order Qty (MOQ)",
            render: (val) => `${val} ${Number(val) === 1 ? "pc" : "units"}`
        },
        { key: "leadTime", label: "Plain Stock Lead Time" },
        { key: "samplePriceText", label: "Sample Request Info", colSpan: 2 },
        {
            key: "sizes",
            label: "Available Sizes",
            colSpan: "full",
            render: (val) =>
                Array.isArray(val) && val.length > 0 ? (
                    <div className="prod_view_chips">
                        {val.map((sz) => (
                            <span key={sz} className="sp_badge sp_badge_outline_navy">
                                {sz}
                            </span>
                        ))}
                    </div>
                ) : (
                    "—"
                )
        },
        {
            key: "productTags",
            label: "Product Tags",
            colSpan: "full",
            render: (val) =>
                Array.isArray(val) && val.length > 0 ? (
                    <div className="prod_view_chips">
                        {val.map((tag) => (
                            <span key={tag} className="sp_badge sp_badge_blue">
                                #{tag}
                            </span>
                        ))}
                    </div>
                ) : (
                    "—"
                )
        },
        {
            key: "pricingTiers",
            label: "Plain Stock Wholesale Price Breaks",
            colSpan: "full",
            render: (val) =>
                Array.isArray(val) && val.length > 0 ? (
                    <div className="prod_view_tiers_grid">
                        {val.map((t, idx) => (
                            <div key={idx} className="view_tier_pill">
                                <span>Qty {t.qty}+</span>
                                <strong>${Number(t.price).toFixed(2)}</strong>
                            </div>
                        ))}
                    </div>
                ) : (
                    "—"
                )
        },
        {
            key: "decorationOptions",
            label: "Decoration Pricing Per Position & Artwork",
            colSpan: "full",
            render: (val, item) =>
                Array.isArray(val) && val.length > 0 ? (
                    <div className="prod_view_decorations_grid">
                        {val.map((dec, idx) => {
                            const isPlain = Boolean(dec.undecorated);
                            const basePrice = Number(item?.startingPrice || 0);
                            const extraPerUnit = isPlain ? 0 : Number(dec.pricePerUnit || 0);
                            const fromPrice = basePrice + extraPerUnit;

                            return (
                                <div
                                    key={idx}
                                    className={`view_dec_card ${isPlain ? "is_plain_card" : ""}`}
                                >
                                    <div className="view_dec_top">
                                        <strong>{dec.name}</strong>
                                        {isPlain ? (
                                            <span className="sp_badge sp_badge_green">
                                                Plain Base: From ${fromPrice.toFixed(2)} / ea
                                            </span>
                                        ) : (
                                            <span className="sp_badge sp_badge_gold">
                                                Branded: From ${fromPrice.toFixed(2)} / ea
                                            </span>
                                        )}
                                    </div>
                                    <div className="view_dec_meta">
                                        <span>
                                            Extra Decoration Cost:{" "}
                                            <strong>
                                                {isPlain
                                                    ? "$0.00 / ea"
                                                    : `+$${extraPerUnit.toFixed(2)} / ea`}
                                            </strong>
                                        </span>
                                        <span>
                                            Setup Fee:{" "}
                                            <strong>
                                                ${Number(dec.setupFee || 0).toFixed(2)}
                                            </strong>
                                        </span>
                                        {dec.leadTime && (
                                            <span>
                                                Lead Time: <strong>{dec.leadTime}</strong>
                                            </span>
                                        )}
                                    </div>
                                    {dec.description && (
                                        <p className="view_dec_desc">{dec.description}</p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    "—"
                )
        },
        {
            key: "artworkSpecFiles",
            label: "Line Art / Spec Template",
            colSpan: "full",
            render: (val) =>
                Array.isArray(val) && val.length > 0 ? (
                    <div className="prod_view_chips">
                        {val.map((file, idx) => (
                            <a
                                key={idx}
                                href={file.url || "#"}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="view_spec_file_link"
                            >
                                <FaFilePdf />
                                <span>{file.name || "Download Spec File"}</span>
                            </a>
                        ))}
                    </div>
                ) : (
                    "No line art / spec file attached."
                )
        },
        {
            key: "colorVariants",
            label: "Colour Variants",
            colSpan: "full",
            render: (val) =>
                Array.isArray(val) && val.length > 0 ? (
                    <div className="prod_view_chips">
                        {val.map((c, idx) => (
                            <span key={idx} className="prod_color_view_chip">
                                <i className="color_dot" style={{ backgroundColor: c.hex }} />
                                <span>
                                    {c.name} ({c.hex})
                                </span>
                                {c.image && (
                                    <img
                                        src={c.image}
                                        alt={c.name}
                                        className="color_chip_thumb"
                                    />
                                )}
                            </span>
                        ))}
                    </div>
                ) : (
                    "—"
                )
        },
        {
            key: "specifications",
            label: "Product Specifications",
            colSpan: "full",
            render: (val) =>
                Array.isArray(val) && val.length > 0 ? (
                    <div className="prod_view_specs_grid">
                        {val.map((s, idx) => (
                            <div key={idx} className="view_spec_item">
                                <span>{s.label}:</span>
                                <strong>{s.value}</strong>
                            </div>
                        ))}
                    </div>
                ) : (
                    "—"
                )
        },
        { key: "priceDisclaimer", label: "Price Disclaimer", colSpan: "full" },
        { key: "description", label: "Overview & Description", colSpan: "full" }
    ];

    return (
        <div className="products_management_page">
            <ReusableCRUD
                entityName="Product"
                entityPlural="Products"
                subtitle="Manage wholesale catalog items, pricing breaks, decoration pricing per position, tags, sizes, colour variants, specifications, and gallery media."
                items={products}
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
                statusFilterOptions={["All", "Active", "Draft", "Discontinued"]}
                statusKey="status"
                searchKeys={[
                    "id",
                    "sku",
                    "name",
                    "categorySlug",
                    "subCategoryLabel",
                    "supplierName",
                    "badge",
                    "description"
                ]}
                externalSearch={globalSearch}
                getItemLabel={(item) =>
                    item ? `${item.name} (${item.sku})` : "Product"
                }
                onAdd={handleAddProduct}
                onEdit={handleEditProduct}
                onDelete={handleDeleteProduct}
            />
        </div>
    );
};