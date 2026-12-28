// src\components\pages\AdminPanel\CategoriesManagement\index.jsx
import React, { useState, useEffect, useMemo } from "react";
import { useOutletContext, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
    FaTags,
    FaLayerGroup,
    FaPlus,
    FaTimes,
    FaCheck,
    FaExternalLinkAlt,
    FaArrowRight
} from "react-icons/fa";
import ReusableCRUD from "../../../CustomCompos/ReusableCRUD";
import CustomDropdown from "../../../CustomCompos/CustomDropdown";
import ImageUploadCompo from "../../../CustomCompos/ImageUploadCompo";
import { CATEGORY_DIRECTORY, STATIC_PRODUCTS } from "../../../../data/staticCatalog";
import "./categoriesManagement.scss";

const FALLBACK_CAT_IMG = "https://placehold.co/600x400/EEF3F8/0B1F3A?text=Category";
const FALLBACK_SUB_IMG = "https://placehold.co/400x400/EEF3F8/0B1F3A?text=Sub+Category";

const CATEGORIES_STORAGE_KEY = "sp_admin_categories";
const SUBCATEGORIES_STORAGE_KEY = "sp_admin_subcategories";

const PRESET_SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL", "One Size", "Qty"];

const STATUS_OPTIONS = [
    { label: "Active", value: "Active" },
    { label: "Draft", value: "Draft" },
    { label: "Inactive", value: "Inactive" }
];

const DEFAULT_META_BY_CATEGORY = {
    clothing: {
        sizes: ["XS", "S", "M", "L", "XL", "2XL", "3XL"],
        branding: ["Embroidery (Left Chest)", "Screen Print", "Digital Transfer", "Heat Press"],
        moq: 25,
        leadTime: "5–7 business days",
        image: "https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?auto=format&fit=crop&w=600&q=80"
    },
    bags: {
        sizes: ["Qty"],
        branding: ["Embroidery", "Screen Print", "Digital Transfer", "Metal Badge Engraving"],
        moq: 25,
        leadTime: "7–10 business days",
        image: "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=600&q=80"
    },
    drinkware: {
        sizes: ["Qty"],
        branding: ["Rotary Laser Engraving", "360° Rotary Digital Print", "Pad Print"],
        moq: 50,
        leadTime: "5–7 business days",
        image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=600&q=80"
    },
    "exhibitions-events": {
        sizes: ["Qty"],
        branding: ["Sublimation Print", "Full Colour Digital Print", "Screen Print"],
        moq: 10,
        leadTime: "7–10 business days",
        image: "https://placehold.co/600x400/EEF3F8/0B1F3A?text=Exhibitions+%26+Events"
    },
    "fun-games": {
        sizes: ["Qty"],
        branding: ["Pad Print", "Digital Transfer"],
        moq: 50,
        leadTime: "5–7 business days",
        image: "https://placehold.co/600x400/EEF3F8/0B1F3A?text=Fun+%26+Games"
    },
    headwear: {
        sizes: ["One Size"],
        branding: ["3D Embroidery", "Flat Embroidery", "Supacolour Transfer"],
        moq: 25,
        leadTime: "5–7 business days",
        image: "https://placehold.co/600x400/EEF3F8/0B1F3A?text=Headwear"
    },
    "more-products": {
        sizes: ["Qty"],
        branding: ["Pad Print", "Laser Engraving", "Full Colour Digital Print"],
        moq: 50,
        leadTime: "5–7 business days",
        image: "https://placehold.co/600x400/EEF3F8/0B1F3A?text=More+Products"
    }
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
    if (s === "inactive") return "sp_badge sp_badge_red";
    return "sp_badge sp_badge_gray";
};

const readStoredArray = (key) => {
    try {
        const parsed = JSON.parse(localStorage.getItem(key));
        return Array.isArray(parsed) ? parsed : null;
    } catch {
        return null;
    }
};

const writeStoredArray = (key, data) => {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch {
        // ignore storage quota errors
    }
};

/**
 * Interactive Default Sizes Picker (No comma-separated input)
 */
function DefaultSizesPicker({ value = [], onChange }) {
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
        <div className="cat_chips_control">
            <div className="preset_pills_row">
                {PRESET_SIZES.map((sz) => {
                    const isActive = selected.includes(sz);
                    return (
                        <button
                            key={sz}
                            type="button"
                            className={`toggle_pill_btn ${isActive ? "active" : ""}`}
                            onClick={() => toggleSize(sz)}
                        >
                            {isActive && <FaCheck />}
                            <span>{sz}</span>
                        </button>
                    );
                })}
            </div>

            {customOnly.length > 0 && (
                <div className="removable_chips_row">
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

            <div className="inline_chip_add_row">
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
                <button type="button" className="chip_add_btn" onClick={handleAddCustom}>
                    <FaPlus /> Add Size
                </button>
            </div>
        </div>
    );
}

/**
 * Interactive Branding / Decoration Options Chip Input
 */
function BrandingChipsInput({ value = [], onChange }) {
    const [textVal, setTextVal] = useState("");
    const chips = Array.isArray(value) ? value : [];

    const handleAdd = () => {
        const clean = textVal.trim();
        if (!clean) return;
        if (!chips.some((c) => c.toLowerCase() === clean.toLowerCase())) {
            onChange([...chips, clean]);
        }
        setTextVal("");
    };

    const handleRemove = (target) => {
        onChange(chips.filter((c) => c !== target));
    };

    return (
        <div className="cat_chips_control">
            {chips.length > 0 && (
                <div className="removable_chips_row">
                    {chips.map((opt) => (
                        <span key={opt} className="removable_chip branding_variant">
                            <span>{opt}</span>
                            <button
                                type="button"
                                onClick={() => handleRemove(opt)}
                                aria-label={`Remove ${opt}`}
                            >
                                <FaTimes />
                            </button>
                        </span>
                    ))}
                </div>
            )}

            <div className="inline_chip_add_row">
                <input
                    type="text"
                    placeholder="Add branding method (e.g. Embroidery, Laser Engraving, Screen Print)"
                    value={textVal}
                    onChange={(e) => setTextVal(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            e.preventDefault();
                            handleAdd();
                        }
                    }}
                />
                <button type="button" className="chip_add_btn" onClick={handleAdd}>
                    <FaPlus /> Add Method
                </button>
            </div>
        </div>
    );
}

/**
 * Hydrate initial Categories & Sub-Categories from staticCatalog.js
 */
const buildInitialData = () => {
    const cats = [];
    const subs = [];
    let catIdx = 1;
    let subIdx = 1;

    Object.entries(CATEGORY_DIRECTORY).forEach(([slug, meta]) => {
        if (slug === "all-products") return;

        const defaults = DEFAULT_META_BY_CATEGORY[slug] || {
            sizes: ["Qty"],
            branding: ["Screen Print", "Digital Transfer"],
            moq: 25,
            leadTime: "5–7 business days",
            image: FALLBACK_CAT_IMG
        };

        const matchedProduct = STATIC_PRODUCTS.find((p) => p.categorySlug === slug);
        const heroImg = matchedProduct?.image || defaults.image || FALLBACK_CAT_IMG;

        cats.push({
            id: `CAT-${String(catIdx).padStart(3, "0")}`,
            title: meta.title,
            slug,
            description: meta.description || "",
            image: heroImg,
            imageFiles: heroImg ? [{ url: heroImg, name: `${slug}-thumb.jpg` }] : [],
            bannerImage: heroImg,
            bannerImageFiles: heroImg ? [{ url: heroImg, name: `${slug}-banner.jpg` }] : [],
            defaultSizes: defaults.sizes,
            defaultBrandingOptions: defaults.branding,
            defaultMoq: defaults.moq,
            defaultLeadTime: defaults.leadTime,
            displayOrder: catIdx,
            showInNavbar: true,
            isFeatured: catIdx <= 4,
            status: "Active",
            seoTitle: `${meta.title} | Star Promotional Products Australia`,
            seoDescription: meta.description || ""
        });

        (meta.subCategories || []).forEach((sub, sOrder) => {
            const matchedSubProd = STATIC_PRODUCTS.find(
                (p) => p.categorySlug === slug && p.subCategorySlug === sub.slug
            );
            const subImg = matchedSubProd?.image || heroImg || FALLBACK_SUB_IMG;

            subs.push({
                id: `SUB-${String(subIdx).padStart(3, "0")}`,
                label: sub.label,
                slug: sub.slug,
                parentCategorySlug: slug,
                description: `Browse our wholesale Australian ${sub.label.toLowerCase()} range under ${meta.title}.`,
                image: subImg,
                imageFiles: subImg ? [{ url: subImg, name: `${sub.slug}-thumb.jpg` }] : [],
                defaultSizes: matchedSubProd?.sizes || defaults.sizes,
                defaultBrandingOptions: matchedSubProd?.brandingOptions || defaults.branding,
                defaultMoq: matchedSubProd?.moq || defaults.moq,
                defaultLeadTime: matchedSubProd?.leadTime || defaults.leadTime,
                displayOrder: sOrder + 1,
                status: "Active"
            });
            subIdx += 1;
        });

        catIdx += 1;
    });

    return { cats, subs };
};

export default function CategoriesManagement({ defaultTab = "categories" }) {
    const { globalSearch = "" } = useOutletContext() || {};
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const activeTab = defaultTab === "subcategories" ? "subcategories" : "categories";
    const parentFilterSlug = searchParams.get("category") || "";

    const [categories, setCategories] = useState([]);
    const [subCategories, setSubCategories] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // ================= GET ALL CATEGORIES & SUB-CATEGORIES =================
    const fetchCatalogTaxonomy = async () => {
        setIsLoading(true);
        try {
            /**
             * REPLACE WITH YOUR GET API CALLS:
             * const [catRes, subRes] = await Promise.all([
             *   apiToken.get("/admin/categories"),
             *   apiToken.get("/admin/sub-categories")
             * ]);
             */
            console.log("[CATEGORIES GET] Fetching categories & sub-categories...");
            const storedCats = readStoredArray(CATEGORIES_STORAGE_KEY);
            const storedSubs = readStoredArray(SUBCATEGORIES_STORAGE_KEY);

            if (storedCats && storedSubs) {
                setCategories(storedCats);
                setSubCategories(storedSubs);
            } else {
                const { cats, subs } = buildInitialData();
                setCategories(cats);
                setSubCategories(subs);
                writeStoredArray(CATEGORIES_STORAGE_KEY, cats);
                writeStoredArray(SUBCATEGORIES_STORAGE_KEY, subs);
            }
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchCatalogTaxonomy();
    }, []);

    // Persist local state across /admin/categories <-> /admin/sub-categories route switches
    const updateCategoriesState = (updater) => {
        setCategories((prev) => {
            const next = typeof updater === "function" ? updater(prev) : updater;
            writeStoredArray(CATEGORIES_STORAGE_KEY, next);
            return next;
        });
    };

    const updateSubCategoriesState = (updater) => {
        setSubCategories((prev) => {
            const next = typeof updater === "function" ? updater(prev) : updater;
            writeStoredArray(SUBCATEGORIES_STORAGE_KEY, next);
            return next;
        });
    };

    const handleSwitchTab = (tab) => {
        if (tab === "subcategories") {
            navigate("/admin/sub-categories");
        } else {
            navigate("/admin/categories");
        }
    };

    const handleJumpToSubCategories = (categorySlug) => {
        navigate(`/admin/sub-categories?category=${encodeURIComponent(categorySlug)}`);
    };

    const handleParentFilterChange = (nextSlug) => {
        if (nextSlug) {
            setSearchParams({ category: nextSlug });
        } else {
            setSearchParams({});
        }
    };

    // Lookup map for parent category title by slug
    const categoryTitleMap = useMemo(() => {
        const map = {};
        categories.forEach((c) => {
            map[c.slug] = c.title;
        });
        return map;
    }, [categories]);

    // Parent category dropdown options for Sub-Categories Add/Edit modal
    const parentCategoryOptions = useMemo(
        () =>
            categories.map((c) => ({
                label: `${c.title} (/${c.slug})`,
                value: c.slug
            })),
        [categories]
    );

    // Filter dropdown options (includes "All Parent Categories")
    const parentFilterOptions = useMemo(
        () => [
            { label: "All Parent Categories", value: "" },
            ...categories.map((c) => ({
                label: `${c.title} (${subCategories.filter((s) => s.parentCategorySlug === c.slug).length})`,
                value: c.slug
            }))
        ],
        [categories, subCategories]
    );

    // Enrich Categories with live sub-category count & product count
    const enrichedCategories = useMemo(
        () =>
            categories.map((cat) => {
                const linkedSubs = subCategories.filter(
                    (s) => s.parentCategorySlug === cat.slug
                );
                const prodCount = STATIC_PRODUCTS.filter(
                    (p) => p.categorySlug === cat.slug
                ).length;
                return {
                    ...cat,
                    subCategoriesList: linkedSubs,
                    subCategoryCount: linkedSubs.length,
                    productCount: prodCount
                };
            }),
        [categories, subCategories]
    );

    // Enrich Sub-Categories with parent title & product count (and optional parent filter)
    const enrichedSubCategories = useMemo(() => {
        const allEnriched = subCategories.map((sub) => {
            const prodCount = STATIC_PRODUCTS.filter(
                (p) =>
                    p.categorySlug === sub.parentCategorySlug &&
                    p.subCategorySlug === sub.slug
            ).length;
            return {
                ...sub,
                parentCategoryTitle:
                    categoryTitleMap[sub.parentCategorySlug] || sub.parentCategorySlug,
                productCount: prodCount
            };
        });

        if (!parentFilterSlug) return allEnriched;
        return allEnriched.filter((s) => s.parentCategorySlug === parentFilterSlug);
    }, [subCategories, categoryTitleMap, parentFilterSlug]);

    // =========================================================================
    // MAIN CATEGORY CRUD HANDLERS (ADD / EDIT / DELETE)
    // =========================================================================
    const handleAddCategory = async (formVals) => {
        const finalSlug = slugify(formVals.slug || formVals.title);
        if (categories.some((c) => c.slug === finalSlug)) {
            toast.error(`Category slug "/${finalSlug}" already exists.`);
            return;
        }

        const addPayload = {
            title: formVals.title,
            slug: finalSlug,
            description: formVals.description,
            image: formVals.imageFiles?.[0]?.url || FALLBACK_CAT_IMG,
            bannerImage:
                formVals.bannerImageFiles?.[0]?.url ||
                formVals.imageFiles?.[0]?.url ||
                FALLBACK_CAT_IMG,
            defaultSizes: formVals.defaultSizes || ["Qty"],
            defaultBrandingOptions: formVals.defaultBrandingOptions || [],
            defaultMoq: Number(formVals.defaultMoq || 1),
            defaultLeadTime: formVals.defaultLeadTime || "5–7 business days",
            displayOrder: Number(formVals.displayOrder || categories.length + 1),
            showInNavbar: Boolean(formVals.showInNavbar),
            isFeatured: Boolean(formVals.isFeatured),
            status: formVals.status || "Active",
            seoTitle: formVals.seoTitle || `${formVals.title} | Star Promotional Products`,
            seoDescription: formVals.seoDescription || formVals.description
        };

        console.log("[CATEGORIES ADD PAYLOAD (POST)]:", addPayload);

        const created = {
            ...addPayload,
            id: `CAT-${Math.floor(100 + Math.random() * 900)}`,
            imageFiles: formVals.imageFiles || [],
            bannerImageFiles: formVals.bannerImageFiles || []
        };

        updateCategoriesState((prev) => [created, ...prev]);
        toast.success(`Category "${created.title}" created successfully!`);
    };

    const handleEditCategory = async (catId, changedFields) => {
        const currentCat = categories.find((c) => c.id === catId);
        const editPayload = { id: catId };

        Object.entries(changedFields).forEach(([key, val]) => {
            if (key === "imageFiles") {
                editPayload.image = val?.[0]?.url || FALLBACK_CAT_IMG;
            } else if (key === "bannerImageFiles") {
                editPayload.bannerImage = val?.[0]?.url || FALLBACK_CAT_IMG;
            } else if (key === "slug") {
                editPayload.slug = slugify(val);
            } else {
                editPayload[key] = val;
            }
        });

        console.log("[CATEGORIES EDIT PAYLOAD (Changed Fields Only)]:", editPayload);

        if (editPayload.slug && currentCat && editPayload.slug !== currentCat.slug) {
            updateSubCategoriesState((prev) =>
                prev.map((s) =>
                    s.parentCategorySlug === currentCat.slug
                        ? { ...s, parentCategorySlug: editPayload.slug }
                        : s
                )
            );
        }

        updateCategoriesState((prev) =>
            prev.map((item) =>
                item.id === catId ? { ...item, ...changedFields, ...editPayload } : item
            )
        );
        toast.success("Category updated successfully!");
    };

    const handleDeleteCategory = async (catItem) => {
        const deletePayload = {
            id: catItem.id,
            slug: catItem.slug,
            removedSubCategoriesCount: catItem.subCategoryCount || 0
        };
        console.log("[CATEGORIES DELETE PAYLOAD]:", deletePayload);

        updateCategoriesState((prev) => prev.filter((item) => item.id !== catItem.id));
        updateSubCategoriesState((prev) =>
            prev.filter((sub) => sub.parentCategorySlug !== catItem.slug)
        );
        toast.info(`Category "${catItem.title}" and its sub-categories deleted.`);
    };

    // =========================================================================
    // SUB-CATEGORY CRUD HANDLERS (ADD / EDIT / DELETE)
    // =========================================================================
    const handleAddSubCategory = async (formVals) => {
        const finalSlug = slugify(formVals.slug || formVals.label);
        const exists = subCategories.some(
            (s) =>
                s.parentCategorySlug === formVals.parentCategorySlug &&
                s.slug === finalSlug
        );
        if (exists) {
            toast.error(`Sub-category slug "${finalSlug}" already exists in this category.`);
            return;
        }

        const addPayload = {
            label: formVals.label,
            slug: finalSlug,
            parentCategorySlug: formVals.parentCategorySlug,
            description: formVals.description || "",
            image: formVals.imageFiles?.[0]?.url || FALLBACK_SUB_IMG,
            defaultSizes: formVals.defaultSizes || ["Qty"],
            defaultBrandingOptions: formVals.defaultBrandingOptions || [],
            defaultMoq: Number(formVals.defaultMoq || 1),
            defaultLeadTime: formVals.defaultLeadTime || "5–7 business days",
            displayOrder: Number(formVals.displayOrder || 1),
            status: formVals.status || "Active"
        };

        console.log("[SUB-CATEGORIES ADD PAYLOAD (POST)]:", addPayload);

        const created = {
            ...addPayload,
            id: `SUB-${Math.floor(100 + Math.random() * 900)}`,
            imageFiles: formVals.imageFiles || []
        };

        updateSubCategoriesState((prev) => [created, ...prev]);
        toast.success(`Sub-Category "${created.label}" created successfully!`);
    };

    const handleEditSubCategory = async (subId, changedFields) => {
        const editPayload = { id: subId };

        Object.entries(changedFields).forEach(([key, val]) => {
            if (key === "imageFiles") {
                editPayload.image = val?.[0]?.url || FALLBACK_SUB_IMG;
            } else if (key === "slug") {
                editPayload.slug = slugify(val);
            } else {
                editPayload[key] = val;
            }
        });

        console.log("[SUB-CATEGORIES EDIT PAYLOAD (Changed Fields Only)]:", editPayload);

        updateSubCategoriesState((prev) =>
            prev.map((item) =>
                item.id === subId ? { ...item, ...changedFields, ...editPayload } : item
            )
        );
        toast.success("Sub-Category updated successfully!");
    };

    const handleDeleteSubCategory = async (subItem) => {
        const deletePayload = {
            id: subItem.id,
            slug: subItem.slug,
            parentCategorySlug: subItem.parentCategorySlug
        };
        console.log("[SUB-CATEGORIES DELETE PAYLOAD]:", deletePayload);

        updateSubCategoriesState((prev) => prev.filter((item) => item.id !== subItem.id));
        toast.info(`Sub-Category "${subItem.label}" deleted.`);
    };

    // =========================================================================
    // TAB 1 CONFIG: MAIN CATEGORIES
    // =========================================================================
    const categoryColumns = [
        {
            key: "title",
            label: "Category",
            minWidth: 250,
            render: (_, item) => (
                <div className="cat_identity_cell">
                    <img
                        src={item.image || FALLBACK_CAT_IMG}
                        alt={item.title}
                        className="crud_img_table_md"
                        loading="lazy"
                    />
                    <div className="cat_identity_meta">
                        <strong className="cat_name_txt">{item.title}</strong>
                        <span className="sp_badge sp_badge_code">/{item.slug}</span>
                    </div>
                </div>
            )
        },
        {
            key: "subCategoryCount",
            label: "Sub-Categories",
            minWidth: 185,
            render: (val, item) => (
                <button
                    type="button"
                    className="cat_sub_count_btn"
                    onClick={() => handleJumpToSubCategories(item.slug)}
                    title={`Manage sub-categories under ${item.title}`}
                >
                    <span className="sp_badge sp_badge_blue">
                        {val} {val === 1 ? "Sub-Category" : "Sub-Categories"}
                    </span>
                    <FaArrowRight className="sub_jump_ico" />
                </button>
            )
        },
        {
            key: "productCount",
            label: "Products",
            minWidth: 140,
            render: (val) => (
                <span className="sp_badge sp_badge_outline_navy">
                    {val} {val === 1 ? "Product" : "Products"}
                </span>
            )
        },
        {
            key: "defaultMoq",
            label: "Defaults (MOQ & Lead)",
            minWidth: 180,
            render: (_, item) => (
                <div className="cat_defaults_cell">
                    <strong>Min. {item.defaultMoq} units</strong>
                    <span>{item.defaultLeadTime}</span>
                </div>
            )
        },
        {
            key: "isFeatured",
            label: "Visibility",
            minWidth: 170,
            render: (_, item) => (
                <div className="cat_visibility_badges">
                    {item.showInNavbar && (
                        <span className="sp_badge sp_badge_navy">Navbar</span>
                    )}
                    {item.isFeatured && (
                        <span className="sp_badge sp_badge_gold">Featured</span>
                    )}
                    {!item.showInNavbar && !item.isFeatured && (
                        <span className="sp_badge sp_badge_gray">Hidden</span>
                    )}
                </div>
            )
        },
        {
            key: "displayOrder",
            label: "Order",
            minWidth: 100,
            render: (val) => <span className="cat_order_num">#{val}</span>
        },
        {
            key: "status",
            label: "Status",
            minWidth: 130,
            render: (val) => <span className={getStatusBadgeClass(val)}>{val}</span>
        }
    ];

    const categoryFormFields = [
        {
            name: "title",
            label: "Category Name",
            type: "text",
            required: "Category name is required.",
            placeholder: "e.g. Clothing, Bags, Drinkware",
            colSpan: 2,
            validation: {
                minLength: { value: 2, message: "Minimum 2 characters required." }
            }
        },
        {
            name: "slug",
            label: "URL Slug",
            type: "text",
            required: "URL slug is required.",
            placeholder: "e.g. clothing (auto-formatted)",
            hint: "Used in storefront path /:categorySlug",
            validation: {
                pattern: {
                    value: /^[a-z0-9-]+$/,
                    message: "Use lowercase letters, numbers, and hyphens only."
                }
            }
        },
        {
            name: "defaultMoq",
            label: "Default Min. Order Qty (MOQ)",
            type: "number",
            min: 1,
            required: "Default MOQ is required.",
            defaultValue: 25,
            validation: {
                min: { value: 1, message: "MOQ must be at least 1." }
            }
        },
        {
            name: "defaultLeadTime",
            label: "Default Lead Time",
            type: "text",
            required: "Default lead time is required.",
            defaultValue: "5–7 business days",
            placeholder: "e.g. 5–7 business days"
        },
        {
            name: "displayOrder",
            label: "Display Order",
            type: "number",
            min: 1,
            required: "Display order is required.",
            defaultValue: 1
        },
        {
            name: "status",
            label: "Status",
            type: "select",
            required: "Status is required.",
            defaultValue: "Active",
            options: STATUS_OPTIONS
        },
        {
            name: "showInNavbar",
            label: "Show in Storefront Navigation Bar",
            type: "checkbox",
            defaultValue: true
        },
        {
            name: "isFeatured",
            label: "Feature in Homepage Popular Categories",
            type: "checkbox",
            defaultValue: false
        },
        {
            name: "description",
            label: "Category Description (Shown on Category Page Header)",
            type: "textarea",
            rows: 3,
            required: "Category description is required.",
            placeholder: "Describe the promotional range in this category...",
            colSpan: "full",
            validation: {
                minLength: { value: 10, message: "Minimum 10 characters required." }
            }
        },
        {
            name: "defaultSizes",
            label: "Default Sizes for Products in this Category",
            type: "custom",
            required: "Select at least one default size option.",
            defaultValue: ["Qty"],
            colSpan: "full",
            customValidate: (val) =>
                Array.isArray(val) && val.length > 0
                    ? true
                    : "Select at least one default size (or 'Qty').",
            render: ({ value, onChange }) => (
                <DefaultSizesPicker value={value} onChange={onChange} />
            )
        },
        {
            name: "defaultBrandingOptions",
            label: "Default Branding / Decoration Methods",
            type: "custom",
            defaultValue: ["Screen Print", "Digital Transfer"],
            colSpan: "full",
            render: ({ value, onChange }) => (
                <BrandingChipsInput value={value} onChange={onChange} />
            )
        },
        {
            name: "imageFiles",
            label: "Category Card Thumbnail Image",
            type: "custom",
            defaultValue: [],
            colSpan: 1,
            render: ({ value, onChange }) => (
                <ImageUploadCompo
                    isMultipleUpload={false}
                    imgType="category-thumb"
                    acceptPdf={false}
                    acceptVector={false}
                    useAuthToken={false}
                    value={Array.isArray(value) ? value : []}
                    onChange={(files) => onChange(files)}
                    helperLabel="Upload square card image"
                />
            )
        },
        {
            name: "bannerImageFiles",
            label: "Category Page Hero Banner Image (Optional)",
            type: "custom",
            defaultValue: [],
            colSpan: 2,
            render: ({ value, onChange }) => (
                <ImageUploadCompo
                    isMultipleUpload={false}
                    imgType="category-banner"
                    acceptPdf={false}
                    acceptVector={false}
                    useAuthToken={false}
                    value={Array.isArray(value) ? value : []}
                    onChange={(files) => onChange(files)}
                    helperLabel="Upload wide banner image for Category Page"
                />
            )
        },
        {
            name: "seoTitle",
            label: "SEO Meta Title",
            type: "text",
            colSpan: 1,
            placeholder: "e.g. Custom Branded Clothing | Star Promotions"
        },
        {
            name: "seoDescription",
            label: "SEO Meta Description",
            type: "text",
            colSpan: 2,
            placeholder: "Short search engine summary (150–160 chars)"
        }
    ];

    const categoryViewFields = [
        {
            key: "bannerImage",
            label: "Category Banner & Thumbnail",
            colSpan: "full",
            render: (val, item) => (
                <div className="cat_view_media_grid">
                    <div className="media_preview_block">
                        <span className="media_caption">Card Thumbnail</span>
                        <img
                            src={item.image || FALLBACK_CAT_IMG}
                            alt={item.title}
                            className="crud_img_view_sm"
                        />
                    </div>
                    <div className="media_preview_block wide_block">
                        <span className="media_caption">Hero Banner</span>
                        <img
                            src={val || item.image || FALLBACK_CAT_IMG}
                            alt={`${item.title} banner`}
                            className="crud_img_view_full"
                        />
                    </div>
                </div>
            )
        },
        {
            key: "id",
            label: "Category ID",
            render: (val) => <span className="sp_badge sp_badge_gray">{val}</span>
        },
        {
            key: "slug",
            label: "Storefront URL Path",
            render: (val) => (
                <a
                    href={`/${val}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cat_preview_link"
                >
                    <span className="sp_badge sp_badge_code">/{val}</span>
                    <FaExternalLinkAlt />
                </a>
            )
        },
        {
            key: "status",
            label: "Status",
            render: (val) => <span className={getStatusBadgeClass(val)}>{val}</span>
        },
        { key: "title", label: "Category Name", colSpan: 2 },
        {
            key: "displayOrder",
            label: "Display Order",
            render: (val) => `#${val}`
        },
        {
            key: "productCount",
            label: "Linked Products",
            render: (val) => (
                <span className="sp_badge sp_badge_outline_navy">
                    {val} {val === 1 ? "Product" : "Products"}
                </span>
            )
        },
        {
            key: "defaultMoq",
            label: "Default MOQ",
            render: (val) => `${val} units`
        },
        { key: "defaultLeadTime", label: "Default Lead Time" },
        {
            key: "showInNavbar",
            label: "Show in Navbar",
            render: (val) => (
                <span className={`sp_badge ${val ? "sp_badge_green" : "sp_badge_gray"}`}>
                    {val ? "Yes" : "No"}
                </span>
            )
        },
        {
            key: "isFeatured",
            label: "Featured on Homepage",
            render: (val) => (
                <span className={`sp_badge ${val ? "sp_badge_gold" : "sp_badge_gray"}`}>
                    {val ? "Featured" : "Standard"}
                </span>
            )
        },
        {
            key: "subCategoryCount",
            label: "Sub-Categories Count",
            render: (val) => `${val} total`
        },
        {
            key: "subCategoriesList",
            label: "Linked Sub-Categories",
            colSpan: "full",
            render: (val, item) => (
                <div className="cat_view_subs_block">
                    {Array.isArray(val) && val.length > 0 ? (
                        <div className="cat_view_chips_row">
                            {val.map((s) => (
                                <span key={s.id} className="sp_badge sp_badge_blue">
                                    {s.label} (/{s.slug})
                                </span>
                            ))}
                        </div>
                    ) : (
                        <span className="cat_empty_hint">No sub-categories linked yet.</span>
                    )}
                    <button
                        type="button"
                        className="manage_subs_inline_btn"
                        onClick={() => handleJumpToSubCategories(item.slug)}
                    >
                        <FaLayerGroup />
                        <span>Add / Manage Sub-Categories</span>
                        <FaArrowRight />
                    </button>
                </div>
            )
        },
        {
            key: "defaultSizes",
            label: "Default Product Sizes",
            colSpan: "full",
            render: (val) =>
                Array.isArray(val) && val.length > 0 ? (
                    <div className="cat_view_chips_row">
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
            key: "defaultBrandingOptions",
            label: "Default Branding / Decoration Methods",
            colSpan: "full",
            render: (val) =>
                Array.isArray(val) && val.length > 0 ? (
                    <div className="cat_view_chips_row">
                        {val.map((opt) => (
                            <span key={opt} className="sp_badge sp_badge_gold">
                                {opt}
                            </span>
                        ))}
                    </div>
                ) : (
                    "—"
                )
        },
        { key: "description", label: "Category Description", colSpan: "full" },
        { key: "seoTitle", label: "SEO Meta Title", colSpan: 1 },
        { key: "seoDescription", label: "SEO Meta Description", colSpan: 2 }
    ];

    // =========================================================================
    // TAB 2 CONFIG: SUB-CATEGORIES
    // =========================================================================
    const subCategoryColumns = [
        {
            key: "label",
            label: "Sub-Category",
            minWidth: 250,
            render: (_, item) => (
                <div className="cat_identity_cell">
                    <img
                        src={item.image || FALLBACK_SUB_IMG}
                        alt={item.label}
                        className="crud_img_table_sm"
                        loading="lazy"
                    />
                    <div className="cat_identity_meta">
                        <strong className="cat_name_txt">{item.label}</strong>
                        <span className="sp_badge sp_badge_code">/{item.slug}</span>
                    </div>
                </div>
            )
        },
        {
            key: "parentCategoryTitle",
            label: "Parent Category",
            minWidth: 190,
            render: (val, item) => (
                <div className="cat_defaults_cell">
                    <span className="sp_badge sp_badge_blue">{val}</span>
                    <span>/{item.parentCategorySlug}</span>
                </div>
            )
        },
        {
            key: "productCount",
            label: "Products",
            minWidth: 140,
            render: (val) => (
                <span className="sp_badge sp_badge_outline_navy">
                    {val} {val === 1 ? "Product" : "Products"}
                </span>
            )
        },
        {
            key: "defaultSizes",
            label: "Default Sizes",
            minWidth: 175,
            render: (val) =>
                Array.isArray(val) && val.length > 0 ? (
                    <span className="cat_sub_text">
                        {val.slice(0, 4).join(", ")}
                        {val.length > 4 ? ` +${val.length - 4}` : ""}
                    </span>
                ) : (
                    "—"
                )
        },
        {
            key: "defaultLeadTime",
            label: "Default Lead Time",
            minWidth: 160
        },
        {
            key: "displayOrder",
            label: "Order",
            minWidth: 95,
            render: (val) => <span className="cat_order_num">#{val}</span>
        },
        {
            key: "status",
            label: "Status",
            minWidth: 130,
            render: (val) => <span className={getStatusBadgeClass(val)}>{val}</span>
        }
    ];

    const subCategoryFormFields = [
        {
            name: "parentCategorySlug",
            label: "Parent Category",
            type: "select",
            required: "Parent category is required.",
            defaultValue: parentFilterSlug || categories[0]?.slug || "clothing",
            options: parentCategoryOptions
        },
        {
            name: "label",
            label: "Sub-Category Name",
            type: "text",
            required: "Sub-category name is required.",
            placeholder: "e.g. Polo Shirts, Backpacks, Insulated Bottles",
            validation: {
                minLength: { value: 2, message: "Minimum 2 characters required." }
            }
        },
        {
            name: "slug",
            label: "URL Slug",
            type: "text",
            required: "Sub-category slug is required.",
            placeholder: "e.g. polo-shirts",
            hint: "Used in /:categorySlug/:subCategorySlug",
            validation: {
                pattern: {
                    value: /^[a-z0-9-]+$/,
                    message: "Use lowercase letters, numbers, and hyphens only."
                }
            }
        },
        {
            name: "defaultMoq",
            label: "Default MOQ",
            type: "number",
            min: 1,
            required: "Default MOQ is required.",
            defaultValue: 25
        },
        {
            name: "defaultLeadTime",
            label: "Default Lead Time",
            type: "text",
            required: "Default lead time is required.",
            defaultValue: "5–7 business days",
            placeholder: "e.g. 5–7 business days"
        },
        {
            name: "displayOrder",
            label: "Display Order",
            type: "number",
            min: 1,
            required: "Display order is required.",
            defaultValue: 1
        },
        {
            name: "status",
            label: "Status",
            type: "select",
            required: "Status is required.",
            defaultValue: "Active",
            options: STATUS_OPTIONS,
            colSpan: 1
        },
        {
            name: "imageFiles",
            label: "Sub-Category Thumbnail Image",
            type: "custom",
            defaultValue: [],
            colSpan: 2,
            render: ({ value, onChange }) => (
                <ImageUploadCompo
                    isMultipleUpload={false}
                    imgType="subcategory-thumb"
                    acceptPdf={false}
                    acceptVector={false}
                    useAuthToken={false}
                    value={Array.isArray(value) ? value : []}
                    onChange={(files) => onChange(files)}
                    helperLabel="Upload sub-category thumbnail image"
                />
            )
        },
        {
            name: "defaultSizes",
            label: "Default Sizes for this Sub-Category",
            type: "custom",
            required: "Select at least one size option.",
            defaultValue: ["Qty"],
            colSpan: "full",
            customValidate: (val) =>
                Array.isArray(val) && val.length > 0
                    ? true
                    : "Select at least one default size (or 'Qty').",
            render: ({ value, onChange }) => (
                <DefaultSizesPicker value={value} onChange={onChange} />
            )
        },
        {
            name: "defaultBrandingOptions",
            label: "Default Branding / Decoration Methods",
            type: "custom",
            defaultValue: ["Screen Print", "Embroidery"],
            colSpan: "full",
            render: ({ value, onChange }) => (
                <BrandingChipsInput value={value} onChange={onChange} />
            )
        },
        {
            name: "description",
            label: "Sub-Category Description",
            type: "textarea",
            rows: 3,
            placeholder: "Optional overview shown when browsing this sub-category...",
            colSpan: "full"
        }
    ];

    const subCategoryViewFields = [
        {
            key: "image",
            label: "Sub-Category Thumbnail",
            colSpan: "full",
            render: (val, item) => (
                <img
                    src={val || FALLBACK_SUB_IMG}
                    alt={item.label}
                    className="crud_img_view_sm"
                />
            )
        },
        {
            key: "id",
            label: "Sub-Category ID",
            render: (val) => <span className="sp_badge sp_badge_gray">{val}</span>
        },
        {
            key: "parentCategoryTitle",
            label: "Parent Category",
            render: (val) => <span className="sp_badge sp_badge_blue">{val}</span>
        },
        {
            key: "status",
            label: "Status",
            render: (val) => <span className={getStatusBadgeClass(val)}>{val}</span>
        },
        { key: "label", label: "Sub-Category Name", colSpan: 2 },
        {
            key: "displayOrder",
            label: "Display Order",
            render: (val) => `#${val}`
        },
        {
            key: "slug",
            label: "Storefront Route",
            colSpan: 2,
            render: (val, item) => (
                <a
                    href={`/${item.parentCategorySlug}/${val}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cat_preview_link"
                >
                    <span className="sp_badge sp_badge_code">
                        /{item.parentCategorySlug}/{val}
                    </span>
                    <FaExternalLinkAlt />
                </a>
            )
        },
        {
            key: "productCount",
            label: "Linked Products",
            render: (val) => (
                <span className="sp_badge sp_badge_outline_navy">
                    {val} {val === 1 ? "Product" : "Products"}
                </span>
            )
        },
        {
            key: "defaultMoq",
            label: "Default MOQ",
            render: (val) => `${val} units`
        },
        { key: "defaultLeadTime", label: "Default Lead Time", colSpan: 2 },
        {
            key: "defaultSizes",
            label: "Default Sizes",
            colSpan: "full",
            render: (val) =>
                Array.isArray(val) && val.length > 0 ? (
                    <div className="cat_view_chips_row">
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
            key: "defaultBrandingOptions",
            label: "Default Branding / Decoration Methods",
            colSpan: "full",
            render: (val) =>
                Array.isArray(val) && val.length > 0 ? (
                    <div className="cat_view_chips_row">
                        {val.map((opt) => (
                            <span key={opt} className="sp_badge sp_badge_gold">
                                {opt}
                            </span>
                        ))}
                    </div>
                ) : (
                    "—"
                )
        },
        { key: "description", label: "Sub-Category Description", colSpan: "full" }
    ];

    return (
        <div className="categories_management_page">
            {/* Synced 2-Tab Switcher Bar + Parent Category Filter (on Sub-Categories tab) */}
            <div className="taxonomy_top_controls">
                <div className="taxonomy_tab_bar" role="tablist" aria-label="Category management tabs">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "categories"}
                        className={`taxonomy_tab_btn ${activeTab === "categories" ? "active" : ""}`}
                        onClick={() => handleSwitchTab("categories")}
                    >
                        <FaTags />
                        <span>Main Categories</span>
                        <small>{categories.length}</small>
                    </button>

                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "subcategories"}
                        className={`taxonomy_tab_btn ${activeTab === "subcategories" ? "active" : ""
                            }`}
                        onClick={() => handleSwitchTab("subcategories")}
                    >
                        <FaLayerGroup />
                        <span>Sub-Categories</span>
                        <small>{subCategories.length}</small>
                    </button>
                </div>

                {activeTab === "subcategories" && (
                    <div className="parent_filter_bar">
                        <span className="filter_lbl">Filter by Parent:</span>
                        <div className="filter_dropdown_wrap">
                            <CustomDropdown
                                options={parentFilterOptions}
                                value={parentFilterSlug}
                                fieldName="parentFilter"
                                placeholder="All Parent Categories"
                                onSelect={(_, val) => handleParentFilterChange(val)}
                            />
                        </div>
                        {parentFilterSlug && (
                            <button
                                type="button"
                                className="clear_parent_filter_btn"
                                onClick={() => handleParentFilterChange("")}
                            >
                                <FaTimes />
                                <span>Show All</span>
                            </button>
                        )}
                    </div>
                )}
            </div>

            {activeTab === "categories" ? (
                <ReusableCRUD
                    key="categories-tab"
                    entityName="Category"
                    entityPlural="Categories"
                    subtitle="Manage storefront categories, URL slugs, default sizes, branding methods, banners, and navbar visibility. Click any sub-category count to manage its sub-categories."
                    items={enrichedCategories}
                    isLoading={isLoading}
                    columns={categoryColumns}
                    formFields={categoryFormFields}
                    viewFields={categoryViewFields}
                    formCols={3}
                    viewCols={3}
                    showSrNo={true}
                    allowAdd={true}
                    allowEdit={true}
                    allowView={true}
                    allowDelete={true}
                    statusFilterOptions={["All", "Active", "Draft", "Inactive"]}
                    statusKey="status"
                    searchKeys={["id", "title", "slug", "description", "seoTitle"]}
                    externalSearch={globalSearch}
                    getItemLabel={(item) =>
                        item ? `${item.title} (/${item.slug})` : "Category"
                    }
                    onAdd={handleAddCategory}
                    onEdit={handleEditCategory}
                    onDelete={handleDeleteCategory}
                />
            ) : (
                <ReusableCRUD
                    key={`subcategories-tab-${parentFilterSlug || "all"}`}
                    entityName="Sub-Category"
                    entityPlural="Sub-Categories"
                    subtitle={
                        parentFilterSlug
                            ? `Showing sub-categories under "${categoryTitleMap[parentFilterSlug] || parentFilterSlug
                            }". New sub-categories default to this parent category.`
                            : "Add, edit, and manage nested sub-categories linked to parent categories, storefront routes, and product defaults."
                    }
                    items={enrichedSubCategories}
                    isLoading={isLoading}
                    columns={subCategoryColumns}
                    formFields={subCategoryFormFields}
                    viewFields={subCategoryViewFields}
                    formCols={3}
                    viewCols={3}
                    showSrNo={true}
                    allowAdd={true}
                    allowEdit={true}
                    allowView={true}
                    allowDelete={true}
                    statusFilterOptions={["All", "Active", "Draft", "Inactive"]}
                    statusKey="status"
                    searchKeys={[
                        "id",
                        "label",
                        "slug",
                        "parentCategoryTitle",
                        "parentCategorySlug",
                        "description"
                    ]}
                    externalSearch={globalSearch}
                    getItemLabel={(item) =>
                        item ? `${item.label} (${item.parentCategoryTitle})` : "Sub-Category"
                    }
                    onAdd={handleAddSubCategory}
                    onEdit={handleEditSubCategory}
                    onDelete={handleDeleteSubCategory}
                />
            )}
        </div>
    );
}