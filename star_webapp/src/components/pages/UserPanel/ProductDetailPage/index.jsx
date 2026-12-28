// src\components\pages\UserPanel\ProductDetailPage\index.jsx
import React, { useState, useEffect, useMemo, useRef } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "react-toastify";
import {
    FaChevronRight,
    FaChevronLeft,
    FaChevronUp,
    FaChevronDown,
    FaStar,
    FaRegStar,
    FaFilePdf,
    FaTimes,
    FaShoppingCart,
    FaEnvelope,
    FaFacebookF,
    FaTwitter,
    FaWhatsapp,
    FaLink,
    FaCheck,
    FaPrint,
    FaBoxOpen,
    FaClock,
    FaMinus,
    FaPlus
} from "react-icons/fa";
import "./productDetailPage.scss";
import CustomButton from "../../../CustomCompos/CustomButton";
import CustomDropdown from "../../../CustomCompos/CustomDropdown";
import CustomModal from "../../../CustomCompos/CustomModal";
import ImageUploadCompo from "../../../CustomCompos/ImageUploadCompo";
import Loader from "../../../CustomCompos/Loader";
import NotFound from "../../../CustomCompos/NotFound";
import { apiToken } from "../../../../api/auth";
import { mapPromoProductToDetail, extractIdFromSlug } from "../../../../utlis/promoProductMapper";
import { USE_STATIC_DATA, STATIC_PRODUCTS, mapStaticProductToDetail } from "../../../../data/staticCatalog";

const EASE = [0.16, 1, 0.3, 1];
const CART_STORAGE_KEY = "sp_cart_items";

const getFileKey = (url = "") =>
    String(url || "")
        .split("?")[0]
        .split("/")
        .pop()
        .toLowerCase();

/**
 * Ensures all colour variant images are present in product.images
 * and resolves the matching gallery index for any selected colour.
 */
const normalizeProductGalleryWithColors = (mapped) => {
    if (!mapped) return null;

    const images = (mapped.images || []).map((img) => ({
        ...img,
        original: img.original || img.url
    }));

    (mapped.colors || []).forEach((col) => {
        if (!col?.image) return;
        const colKey = getFileKey(col.image);
        const exists = images.some(
            (img) =>
                img.url === col.image ||
                img.original === col.image ||
                (colKey && getFileKey(img.original || img.url) === colKey)
        );
        if (!exists) {
            images.push({
                url: col.image,
                thumb: col.image,
                original: col.image,
                alt: `${mapped.name} - ${col.name}`
            });
        }
    });

    return { ...mapped, images };
};

const findImageIndexForColour = (images = [], colourObj = null) => {
    if (!Array.isArray(images) || images.length === 0 || !colourObj) return -1;

    // 1. Direct URL or filename match
    if (colourObj.image) {
        const targetKey = getFileKey(colourObj.image);
        const exactIdx = images.findIndex(
            (img) =>
                img.url === colourObj.image ||
                img.original === colourObj.image ||
                (targetKey && getFileKey(img.original || img.url) === targetKey)
        );
        if (exactIdx !== -1) return exactIdx;
    }

    // 2. Fallback: match colour name in image alt text
    const rawName = String(colourObj.name || "").trim().toLowerCase();
    if (!rawName || rawName === "pms" || rawName === "standard") return -1;

    const words = rawName
        .split(/[\s/\-_]+/)
        .filter((w) => w.length >= 3 && !["dark", "light", "bright", "pastel"].includes(w));
    const searchTerms = [rawName, ...words];
    const groupShotRegex = /\b(collection|various|multiple|assorted|range|set of|colours|colors|lineup|group)\b/i;

    let bestIdx = -1;
    let bestScore = 0;

    images.forEach((img, idx) => {
        const alt = String(img.alt || "").toLowerCase();
        if (!alt) return;
        let score = 0;
        for (const term of searchTerms) {
            const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            if (new RegExp(`\\b${escaped}\\b`, "i").test(alt)) {
                score += term === rawName ? 3 : 2;
            }
        }
        if (score > 0 && !groupShotRegex.test(alt)) score += 2;
        if (score > bestScore) {
            bestScore = score;
            bestIdx = idx;
        }
    });

    return bestIdx;
};

export default function ProductDetailPage() {
    const { productSlug } = useParams();
    const location = useLocation();
    const passedRawProduct = location.state?.rawProduct || null;

    const thumbRailRef = useRef(null);
    const thumbItemRefs = useRef([]);

    const [product, setProduct] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const [activeImgIdx, setActiveImgIdx] = useState(0);
    const [selectedColor, setSelectedColor] = useState(null);
    const [selectedPriceGroupIdx, setSelectedPriceGroupIdx] = useState(0);
    const [sizeQuantities, setSizeQuantities] = useState({});
    const [uploadedArtwork, setUploadedArtwork] = useState([]);
    const [activeDetailTab, setActiveDetailTab] = useState("specs");
    const [linkCopied, setLinkCopied] = useState(false);

    const [isSampleModalOpen, setIsSampleModalOpen] = useState(false);
    const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
    const [sampleForm, setSampleForm] = useState({ name: "", email: "", phone: "", notes: "" });
    const [reviewForm, setReviewForm] = useState({ rating: 5, name: "", comment: "" });

    const initializeProductSelections = (rawMapped) => {
        const mapped = normalizeProductGalleryWithColors(rawMapped);
        setProduct(mapped);
        setSelectedPriceGroupIdx(0);
        setUploadedArtwork([]);

        const firstColor = mapped.colors?.[0] || null;
        setSelectedColor(firstColor);

        const initialImgIdx = findImageIndexForColour(mapped.images, firstColor);
        setActiveImgIdx(initialImgIdx !== -1 ? initialImgIdx : 0);

        const initSizes = {};
        (mapped.sizes || ["Qty"]).forEach((sz, idx) => {
            initSizes[sz] = idx === 0 && mapped.sizes.length === 1 ? mapped.moq || 1 : 0;
        });
        setSizeQuantities(initSizes);
    };

    useEffect(() => {
        let isMounted = true;
        const controller = new AbortController();

        const loadProduct = async () => {
            // MODE 1: STATIC DATA ONLY
            if (USE_STATIC_DATA) {
                setIsLoading(true);
                const found = STATIC_PRODUCTS.find(
                    (item) => item.slug === productSlug || item.id === productSlug
                );

                if (isMounted) {
                    if (found) {
                        initializeProductSelections(mapStaticProductToDetail(found));
                    } else {
                        setProduct(null);
                    }
                    setIsLoading(false);
                }
                return;
            }

            // MODE 2: API DATA ONLY
            if (passedRawProduct) {
                const mapped = mapPromoProductToDetail(passedRawProduct);
                if (isMounted) {
                    initializeProductSelections(mapped);
                    setIsLoading(false);
                }
            }

            const apiId = extractIdFromSlug(productSlug) || passedRawProduct?.meta?.id;
            if (!apiId) {
                if (isMounted) {
                    if (!passedRawProduct) setProduct(null);
                    setIsLoading(false);
                }
                return;
            }

            if (!passedRawProduct) setIsLoading(true);

            try {
                const response = await apiToken.get(`products/${apiId}`, {
                    signal: controller.signal
                });
                const rawItem = response?.data?.data || response?.data;

                if (isMounted && rawItem && (rawItem.product || rawItem.overview)) {
                    initializeProductSelections(mapPromoProductToDetail(rawItem));
                } else if (isMounted && !passedRawProduct) {
                    setProduct(null);
                }
            } catch (error) {
                if (error.name !== "CanceledError" && error.code !== "ERR_CANCELED") {
                    console.error(
                        "Product Detail API Error:",
                        error.response?.status,
                        error.response?.data || error.message
                    );
                    if (isMounted && !passedRawProduct) setProduct(null);
                }
            } finally {
                if (isMounted) setIsLoading(false);
            }
        };

        loadProduct();
        return () => {
            isMounted = false;
            controller.abort();
        };
    }, [productSlug, passedRawProduct]);

    // Auto-scroll thumbnail rail so active thumbnail stays inside view
    useEffect(() => {
        const activeThumb = thumbItemRefs.current[activeImgIdx];
        if (activeThumb) {
            activeThumb.scrollIntoView({
                behavior: "smooth",
                block: "nearest",
                inline: "nearest"
            });
        }
    }, [activeImgIdx]);

    const totalSelectedQty = useMemo(
        () => Object.values(sizeQuantities).reduce((sum, val) => sum + (Number(val) || 0), 0),
        [sizeQuantities]
    );

    const activePriceGroup = product?.priceGroups?.[selectedPriceGroupIdx] || null;
    const activePriceBreaks = activePriceGroup?.priceBreaks || [];

    const activeTierIndex = useMemo(() => {
        if (!activePriceBreaks.length) return 0;
        const effectiveQty = totalSelectedQty > 0 ? totalSelectedQty : activePriceBreaks[0].qty;
        let idx = 0;
        activePriceBreaks.forEach((tier, i) => {
            if (effectiveQty >= tier.qty) idx = i;
        });
        return idx;
    }, [activePriceBreaks, totalSelectedQty]);

    if (isLoading) {
        return <Loader text="Loading product details..." />;
    }

    if (!product) {
        return <NotFound />;
    }

    const activeTier = activePriceBreaks[activeTierIndex] || null;
    const unitPrice = activeTier ? activeTier.price : null;
    const setupFee = activePriceGroup?.setup || 0;
    const totalOrderEstimate =
        unitPrice !== null
            ? unitPrice * (totalSelectedQty > 0 ? totalSelectedQty : 1) + setupFee
            : null;

    const colorDropdownOptions = product.colors.map((c) => ({
        label: c.name,
        value: c.name,
        icon: (
            <span
                style={{
                    width: 14,
                    height: 14,
                    borderRadius: "50%",
                    background: c.hex,
                    border: "1px solid rgba(0,0,0,0.2)",
                    display: "inline-block"
                }}
            />
        )
    }));

    const handleScrollRail = (dir) => {
        if (!thumbRailRef.current) return;
        thumbRailRef.current.scrollBy({
            top: dir * 210,
            behavior: "smooth"
        });
    };

    const handlePrevImage = () => {
        if (!product.images.length) return;
        setActiveImgIdx((prev) => (prev - 1 + product.images.length) % product.images.length);
    };

    const handleNextImage = () => {
        if (!product.images.length) return;
        setActiveImgIdx((prev) => (prev + 1) % product.images.length);
    };

    const handleColourSelect = (col) => {
        setSelectedColor(col);
        const matchIdx = findImageIndexForColour(product.images, col);
        if (matchIdx !== -1) {
            setActiveImgIdx(matchIdx);
        }
    };

    const handleSizeQtyChange = (size, rawValue) => {
        const cleanVal = Math.max(0, parseInt(rawValue, 10) || 0);
        setSizeQuantities((prev) => ({ ...prev, [size]: cleanVal }));
    };

    const handleTierQuickApply = (tierQty) => {
        const firstSize = product.sizes?.[0] || "Qty";
        if (totalSelectedQty < tierQty) {
            setSizeQuantities((prev) => ({
                ...prev,
                [firstSize]: (prev[firstSize] || 0) + (tierQty - totalSelectedQty)
            }));
            toast.info(`Quantity updated to ${tierQty} pcs to unlock this price break.`);
        }
    };

    // Social Share Helpers (Native app on mobile + web app on desktop)
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    const shareText = `Check out ${product.name} (SKU: ${product.sku}) at Star Promotional Products:`;

    const shareLinks = {
        whatsapp: `https://api.whatsapp.com/send?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`,
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
        twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`
    };

    const handleCopyProductLink = async () => {
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(shareUrl);
            } else {
                const tempInput = document.createElement("input");
                tempInput.value = shareUrl;
                document.body.appendChild(tempInput);
                tempInput.select();
                document.execCommand("copy");
                document.body.removeChild(tempInput);
            }
            setLinkCopied(true);
            toast.success("Product link copied to clipboard!");
            setTimeout(() => setLinkCopied(false), 2200);
        } catch {
            toast.error("Unable to copy link. Please copy from the address bar.");
        }
    };

    const handleAddToCart = () => {
        if (totalSelectedQty === 0) {
            toast.info("Enter quantity for at least one size before adding to cart.");
            return;
        }

        const activeSizesBreakdown = Object.entries(sizeQuantities)
            .filter(([, qty]) => Number(qty) > 0)
            .map(([size, qty]) => ({ size, qty: Number(qty) }));

        const firstArtwork = uploadedArtwork?.[0] || null;
        const artworkData = firstArtwork
            ? {
                name:
                    firstArtwork.name ||
                    firstArtwork.file?.name ||
                    String(firstArtwork.url || "").split("/").pop() ||
                    "Uploaded Artwork",
                url: firstArtwork.url || ""
            }
            : null;

        const newCartItem = {
            id: `cart-${product.id}-${Date.now()}`,
            productId: product.id,
            sku: product.sku,
            name: product.name,
            supplierName: product.supplierName || "Star Promotions",
            productPath: `/${product.categorySlug}/${product.subCategorySlug}/${product.slug}`,
            image: product.images[activeImgIdx]?.url || product.images[0]?.url || "",
            colour: selectedColor?.name || "Standard",
            colourHex: selectedColor?.hex || "#0B1F3A",
            size: activeSizesBreakdown.length === 1 ? activeSizesBreakdown[0].size : "",
            sizeBreakdown: activeSizesBreakdown,
            decoration: activePriceGroup?.name || "No Decoration",
            leadTime: activePriceGroup?.leadTime || "",
            setupFee: setupFee || 0,
            artwork: artworkData,
            unitPrice: unitPrice || 0,
            quantity: totalSelectedQty
        };

        try {
            const existing = JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || [];
            localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([...existing, newCartItem]));
            window.dispatchEvent(new Event("cartChange"));
        } catch {
            // ignore storage errors
        }

        toast.success(
            `Added ${totalSelectedQty} × ${product.name} (${selectedColor?.name || "Standard"}) to cart!`
        );
    };

    const handleSampleSubmit = (e) => {
        e.preventDefault();
        toast.success(`Sample request submitted for ${product.name}!`);
        setIsSampleModalOpen(false);
        setSampleForm({ name: "", email: "", phone: "", notes: "" });
    };

    const handleReviewSubmit = (e) => {
        e.preventDefault();
        toast.success("Thank you! Your product review has been submitted.");
        setIsReviewModalOpen(false);
        setReviewForm({ rating: 5, name: "", comment: "" });
    };

    const firstAttachmentUrl =
        product.attachedFiles?.lineArt?.[0] || product.attachedFiles?.sizeCharts?.[0] || null;

    return (
        <div className="modern_pdp_wrapper">
            {/* Clean Top Breadcrumb Strip */}
            <div className="pdp_top_strip">
                <div className="sp_container strip_inner">
                    <nav className="pdp_breadcrumb" aria-label="Breadcrumb">
                        <Link to="/">Home</Link>
                        <FaChevronRight />
                        <Link to={`/${product.categorySlug}`}>{product.categoryLabel}</Link>
                        <FaChevronRight />
                        <Link to={`/${product.categorySlug}/${product.subCategorySlug}`}>
                            {product.subCategoryLabel}
                        </Link>
                        <FaChevronRight />
                        <span className="current">{product.name}</span>
                    </nav>

                    <div className="top_meta_actions">
                        <span className="sku_badge">
                            SKU: <strong>{product.sku}</strong>
                        </span>
                        {firstAttachmentUrl ? (
                            <a
                                href={firstAttachmentUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="pdf_pill_btn"
                            >
                                <FaFilePdf />
                                <span>Download Line Art / Spec</span>
                            </a>
                        ) : (
                            <button
                                type="button"
                                className="pdf_pill_btn"
                                onClick={() =>
                                    toast.info(`Spec sheet request noted for SKU: ${product.sku}`)
                                }
                            >
                                <FaFilePdf />
                                <span>Request Spec PDF</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="sp_container pdp_main_container">
                <div className="pdp_studio_grid">
                    {/* AREA 1: Studio Product Gallery */}
                    <motion.div
                        className="studio_gallery_card"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: false, amount: "some" }}
                        transition={{ duration: 0.5, ease: EASE }}
                    >
                        <div
                            className={`gallery_split ${product.images.length <= 1 ? "single_image" : ""
                                }`}
                        >
                            {product.images.length > 1 && (
                                <div className="thumb_rail_shell">
                                    {product.images.length > 5 && (
                                        <button
                                            type="button"
                                            className="rail_scroll_btn"
                                            onClick={() => handleScrollRail(-1)}
                                            aria-label="Scroll thumbnails up"
                                        >
                                            <FaChevronUp />
                                        </button>
                                    )}

                                    <div className="vertical_thumb_rail" ref={thumbRailRef}>
                                        {product.images.map((imgObj, idx) => (
                                            <button
                                                key={`${imgObj.url}-${idx}`}
                                                ref={(el) => {
                                                    thumbItemRefs.current[idx] = el;
                                                }}
                                                type="button"
                                                className={`rail_thumb ${idx === activeImgIdx ? "active" : ""
                                                    }`}
                                                onClick={() => setActiveImgIdx(idx)}
                                            >
                                                <img src={imgObj.thumb} alt={imgObj.alt} loading="lazy" />
                                            </button>
                                        ))}
                                    </div>

                                    {product.images.length > 5 && (
                                        <button
                                            type="button"
                                            className="rail_scroll_btn"
                                            onClick={() => handleScrollRail(1)}
                                            aria-label="Scroll thumbnails down"
                                        >
                                            <FaChevronDown />
                                        </button>
                                    )}
                                </div>
                            )}

                            <div className="stage_canvas">
                                <AnimatePresence mode="wait">
                                    <motion.img
                                        key={product.images[activeImgIdx]?.url}
                                        src={product.images[activeImgIdx]?.url}
                                        alt={product.images[activeImgIdx]?.alt || product.name}
                                        initial={{ opacity: 0, scale: 0.96 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.96 }}
                                        transition={{ duration: 0.28, ease: EASE }}
                                    />
                                </AnimatePresence>

                                {product.images.length > 1 && (
                                    <>
                                        <button
                                            type="button"
                                            className="stage_nav_arrow prev"
                                            onClick={handlePrevImage}
                                            aria-label="Previous image"
                                        >
                                            <FaChevronLeft />
                                        </button>
                                        <button
                                            type="button"
                                            className="stage_nav_arrow next"
                                            onClick={handleNextImage}
                                            aria-label="Next image"
                                        >
                                            <FaChevronRight />
                                        </button>

                                        {product.images.length <= 6 ? (
                                            <div className="stage_dots">
                                                {product.images.map((_, idx) => (
                                                    <button
                                                        key={idx}
                                                        type="button"
                                                        className={`dot ${idx === activeImgIdx ? "active" : ""
                                                            }`}
                                                        onClick={() => setActiveImgIdx(idx)}
                                                        aria-label={`Slide ${idx + 1}`}
                                                    />
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="stage_counter_pill">
                                                {activeImgIdx + 1} / {product.images.length}
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Gallery Footer: Reviews & Real Social Share Bar */}
                        <div className="gallery_footer_bar">
                            <div className="rating_box">
                                <div className="stars">
                                    {[1, 2, 3, 4, 5].map((star) =>
                                        star <= product.rating ? (
                                            <FaStar key={star} className="filled" />
                                        ) : (
                                            <FaRegStar key={star} />
                                        )
                                    )}
                                </div>
                                <button
                                    type="button"
                                    className="review_trigger"
                                    onClick={() => setIsReviewModalOpen(true)}
                                >
                                    Be the first to review this product
                                </button>
                            </div>

                            <div className="share_cluster">
                                <span>SHARE:</span>
                                <a
                                    href={shareLinks.whatsapp}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="share_btn whatsapp_btn"
                                    title="Share on WhatsApp"
                                    aria-label="Share on WhatsApp"
                                >
                                    <FaWhatsapp />
                                </a>
                                <a
                                    href={shareLinks.facebook}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="share_btn"
                                    title="Share on Facebook"
                                    aria-label="Share on Facebook"
                                >
                                    <FaFacebookF />
                                </a>
                                <a
                                    href={shareLinks.twitter}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="share_btn"
                                    title="Share on X / Twitter"
                                    aria-label="Share on X / Twitter"
                                >
                                    <FaTwitter />
                                </a>
                                <button
                                    type="button"
                                    className={`share_btn ${linkCopied ? "copied" : ""}`}
                                    onClick={handleCopyProductLink}
                                    title="Copy product link"
                                    aria-label="Copy product link"
                                >
                                    {linkCopied ? <FaCheck /> : <FaLink />}
                                </button>
                                <button
                                    type="button"
                                    className="share_btn"
                                    onClick={() => window.print()}
                                    title="Print product page"
                                    aria-label="Print product page"
                                >
                                    <FaPrint />
                                </button>
                            </div>
                        </div>
                    </motion.div>

                    {/* AREA 2: Product Heading Block */}
                    <motion.div
                        className="product_heading_block"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: false, amount: "some" }}
                        transition={{ duration: 0.45, ease: EASE }}
                    >
                        <span className="subcat_kicker">
                            {product.subCategoryLabel}
                            {product.supplierName ? ` • ${product.supplierName}` : ""}
                        </span>
                        <h1>{product.name}</h1>
                        <p className="short_features_copy">{product.shortFeatures}</p>
                    </motion.div>

                    {/* AREA 3: Specifications / Overview / Tags Tabs */}
                    <motion.div
                        className="details_tabs_card"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: false, amount: "some" }}
                        transition={{ duration: 0.5, ease: EASE }}
                    >
                        <div className="tabs_nav_bar" role="tablist">
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeDetailTab === "specs"}
                                className={`tab_pill ${activeDetailTab === "specs" ? "active" : ""}`}
                                onClick={() => setActiveDetailTab("specs")}
                            >
                                Products Specifications
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeDetailTab === "overview"}
                                className={`tab_pill ${activeDetailTab === "overview" ? "active" : ""}`}
                                onClick={() => setActiveDetailTab("overview")}
                            >
                                Overview &amp; Features
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeDetailTab === "tags"}
                                className={`tab_pill ${activeDetailTab === "tags" ? "active" : ""}`}
                                onClick={() => setActiveDetailTab("tags")}
                            >
                                Product Tags ({product.productTags?.length || 0})
                            </button>
                        </div>

                        <div className="tabs_body">
                            <AnimatePresence mode="wait">
                                {activeDetailTab === "specs" && (
                                    <motion.div
                                        key="specs"
                                        className="modern_specs_grid"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -8 }}
                                        transition={{ duration: 0.25 }}
                                    >
                                        {product.specifications.map((row) => (
                                            <div
                                                key={row.label}
                                                className={`spec_tile ${row.value.length > 90 ? "full_span" : ""
                                                    }`}
                                            >
                                                <span className="spec_lbl">{row.label}</span>
                                                <strong className="spec_val">{row.value}</strong>
                                            </div>
                                        ))}
                                    </motion.div>
                                )}

                                {activeDetailTab === "overview" && (
                                    <motion.div
                                        key="overview"
                                        className="overview_rich_text"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -8 }}
                                        transition={{ duration: 0.25 }}
                                        dangerouslySetInnerHTML={{
                                            __html: product.fullDescriptionHtml
                                        }}
                                    />
                                )}

                                {activeDetailTab === "tags" && (
                                    <motion.div
                                        key="tags"
                                        className="modern_tags_cloud"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -8 }}
                                        transition={{ duration: 0.25 }}
                                    >
                                        {product.productTags?.length > 0 ? (
                                            product.productTags.map((tag) => (
                                                <Link
                                                    key={tag.label}
                                                    to={`/all-products?q=${encodeURIComponent(tag.label)}`}
                                                    className="tag_chip"
                                                >
                                                    <span>{tag.label}</span>
                                                    {tag.count !== null && <small>({tag.count})</small>}
                                                </Link>
                                            ))
                                        ) : (
                                            <p className="overview_rich_text">No tags available.</p>
                                        )}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </motion.div>

                    {/* AREA 4: 3-Step Wholesale Configurator & Sticky Order Dock */}
                    <div className="pdp_config_steps_wrap">
                        {/* STEP 01: Colour & Redesigned Size Quantity Inputs */}
                        <motion.div
                            className="config_step_card"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: false, amount: "some" }}
                            transition={{ duration: 0.45, ease: EASE }}
                        >
                            <div className="step_header">
                                <span className="step_badge">01</span>
                                <div>
                                    <h3>
                                        {product.sizes.length > 1
                                            ? "Select Colour & Size Quantities"
                                            : "Select Colour & Order Quantity"}
                                    </h3>
                                    <small>
                                        Selected Colour: <strong>{selectedColor?.name}</strong> &bull; Total
                                        Units: <strong>{totalSelectedQty}</strong>
                                    </small>
                                </div>
                            </div>

                            <div className="colour_selector_split">
                                <div className="swatches_group">
                                    <span className="field_mini_label">Available Colours</span>
                                    <div className="swatches_row">
                                        {product.colors.map((col) => (
                                            <button
                                                key={col.name}
                                                type="button"
                                                className={`swatch_dot_btn ${selectedColor?.name === col.name ? "active" : ""
                                                    }`}
                                                onClick={() => handleColourSelect(col)}
                                                title={col.name}
                                                aria-label={col.name}
                                            >
                                                <span style={{ backgroundColor: col.hex }} />
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="dropdown_group">
                                    <span className="field_mini_label">Select Colour</span>
                                    <CustomDropdown
                                        options={colorDropdownOptions}
                                        value={selectedColor?.name || ""}
                                        fieldName="colour"
                                        placeholder="Select Colour"
                                        onSelect={(_, val) => {
                                            const found = product.colors.find((c) => c.name === val);
                                            if (found) handleColourSelect(found);
                                        }}
                                    />
                                </div>
                            </div>
                            <div className="sizes_section">
                                <div className="sizes_head_row">
                                    <span className="field_mini_label">
                                        {product.sizes.length > 1
                                            ? "Select Size (Enter Quantity)"
                                            : "Order Quantity"}
                                    </span>
                                    <span className="sizes_total_badge">
                                        Total: <strong>{totalSelectedQty}</strong> pcs
                                    </span>
                                </div>

                                <div className="sizes_matrix_grid">
                                    {product.sizes.map((size) => {
                                        const qtyVal = sizeQuantities[size] ?? 0;
                                        return (
                                            <div
                                                key={size}
                                                className={`size_cell ${qtyVal > 0 ? "has_qty" : ""}`}
                                            >
                                                <div className="sz_lbl_row">
                                                    <span className="sz_lbl">{size}</span>
                                                    <span className="sz_hint">Qty</span>
                                                </div>

                                                <div className="size_input_control">
                                                    <button
                                                        type="button"
                                                        className="step_btn"
                                                        onClick={() =>
                                                            handleSizeQtyChange(size, qtyVal - 1)
                                                        }
                                                        disabled={qtyVal <= 0}
                                                        aria-label={`Decrease quantity for ${size}`}
                                                    >
                                                        <FaMinus />
                                                    </button>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        placeholder="0"
                                                        value={qtyVal}
                                                        onChange={(e) =>
                                                            handleSizeQtyChange(size, e.target.value)
                                                        }
                                                        aria-label={`Quantity for ${size}`}
                                                    />
                                                    <button
                                                        type="button"
                                                        className="step_btn"
                                                        onClick={() =>
                                                            handleSizeQtyChange(size, qtyVal + 1)
                                                        }
                                                        aria-label={`Increase quantity for ${size}`}
                                                    >
                                                        <FaPlus />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </motion.div>

                        {/* STEP 02: Dynamic Price Breaks & Sample Request */}
                        <motion.div
                            className="config_step_card"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: false, amount: "some" }}
                            transition={{ duration: 0.45, ease: EASE }}
                        >
                            <div className="step_header">
                                <span className="step_badge">02</span>
                                <div>
                                    <h3>
                                        {activePriceGroup?.undecorated
                                            ? "Plain Stock Price Breaks"
                                            : `${activePriceGroup?.type || "Wholesale"} Price Breaks`}
                                    </h3>
                                    <small>
                                        {activePriceGroup?.leadTime ? (
                                            <>
                                                <FaClock />
                                                Lead Time: <strong>{activePriceGroup.leadTime}</strong>
                                                {setupFee > 0 && (
                                                    <>
                                                        {" "}
                                                        &bull; Setup: <strong>${setupFee.toFixed(2)}</strong>
                                                    </>
                                                )}
                                            </>
                                        ) : (
                                            "Active tier updates automatically as your total quantity increases"
                                        )}
                                    </small>
                                </div>
                            </div>

                            {activePriceBreaks.length > 0 ? (
                                <div className="price_tiers_row">
                                    {activePriceBreaks.map((tier, idx) => {
                                        const isCurrentTier = idx === activeTierIndex;
                                        return (
                                            <button
                                                type="button"
                                                key={`${tier.qty}-${tier.price}`}
                                                className={`tier_cell ${isCurrentTier ? "active" : ""}`}
                                                onClick={() => handleTierQuickApply(tier.qty)}
                                                title={`Click to set at least ${tier.qty} units`}
                                            >
                                                {isCurrentTier && (
                                                    <span className="tier_active_tag">Applied</span>
                                                )}
                                                <span className="tier_qty">Qty {tier.qty}+</span>
                                                <strong className="tier_price">
                                                    ${tier.price.toFixed(2)}
                                                </strong>
                                                <small>{activePriceGroup?.currency || "AUD"} / ea</small>
                                            </button>
                                        );
                                    })}
                                </div>
                            ) : (
                                <p className="short_features_copy" style={{ marginBottom: 14 }}>
                                    Pricing is available on quote for this item. Contact our sales team for
                                    live wholesale rates.
                                </p>
                            )}

                            {product.priceDisclaimer && (
                                <p className="short_features_copy" style={{ fontSize: 12, marginBottom: 12 }}>
                                    {product.priceDisclaimer}
                                </p>
                            )}

                            <div className="sample_strip">
                                <div className="sample_text">
                                    <span className="sample_title">
                                        <FaBoxOpen /> {product.sampleInfo.label}
                                    </span>
                                    <span className="sample_sub">
                                        Samples available on request &bull; {product.sampleInfo.priceText}
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    className="sample_btn"
                                    onClick={() => setIsSampleModalOpen(true)}
                                >
                                    Sample Request
                                </button>
                            </div>
                        </motion.div>

                        {/* STEP 03: Decoration Options & Upload Artwork */}
                        <motion.div
                            className="config_step_card"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: false, amount: "some" }}
                            transition={{ duration: 0.45, ease: EASE }}
                        >
                            <div className="step_header">
                                <span className="step_badge">03</span>
                                <div>
                                    <h3>Decoration Pricing Per Position &amp; Artwork</h3>
                                    <small>Choose branding method and attach vector artwork</small>
                                </div>
                            </div>

                            {product.priceGroups.length > 0 && (
                                <div className="decoration_pills_grid">
                                    {product.priceGroups.map((group, idx) => (
                                        <button
                                            key={group.key}
                                            type="button"
                                            className={`dec_pill_btn ${selectedPriceGroupIdx === idx ? "active" : ""
                                                }`}
                                            onClick={() => setSelectedPriceGroupIdx(idx)}
                                            title={group.description}
                                        >
                                            <span>{group.name}</span>
                                            <small>
                                                From $
                                                {group.priceBreaks[
                                                    group.priceBreaks.length - 1
                                                ]?.price.toFixed(2)}
                                            </small>
                                        </button>
                                    ))}
                                </div>
                            )}

                            <div className="artwork_upload_block">
                                <span className="field_mini_label">Upload Artwork</span>
                                <ImageUploadCompo
                                    isMultipleUpload={false}
                                    imgType="artwork"
                                    acceptPdf={true}
                                    acceptVector={true}
                                    useAuthToken={false}
                                    value={uploadedArtwork}
                                    onChange={(files) => setUploadedArtwork(files)}
                                    helperLabel="Upload vector artwork (.ai, .eps, .pdf)"
                                />
                                <p className="artwork_note">
                                    Artwork files need to be supplied in vector format as <strong>.ai</strong>,{" "}
                                    <strong>.eps</strong> or <strong>.pdf</strong> files. If you do not have
                                    the suitable file types available then please contact us at{" "}
                                    <a href="mailto:sales@starpromotions.com.au">
                                        sales@starpromotions.com.au
                                    </a>{" "}
                                    and we can discuss the options for our designers to help create the
                                    artwork files for you.
                                </p>
                            </div>
                        </motion.div>

                        {/* STICKY LIVE ORDER SUMMARY & CTA DOCK */}
                        <div className="sticky_order_dock">
                            <div className="dock_top_meta">
                                <button
                                    type="button"
                                    className="decoration_reset_tag"
                                    onClick={() => setSelectedPriceGroupIdx(0)}
                                    title="Reset to default option"
                                >
                                    <FaTimes />
                                    <span>{activePriceGroup?.name || "Standard"}</span>
                                </button>

                                {totalSelectedQty > 0 && totalOrderEstimate !== null && (
                                    <span className="est_total_text">
                                        Est. Total ({totalSelectedQty} pcs):{" "}
                                        <strong>${totalOrderEstimate.toFixed(2)}</strong>
                                    </span>
                                )}
                            </div>

                            <div className="dock_bottom_row">
                                <div className="gst_price_block">
                                    <span>Unit Price ({activePriceGroup?.currency || "AUD"})</span>
                                    <strong>
                                        {unitPrice !== null ? `$${unitPrice.toFixed(2)}` : "POA"}
                                    </strong>
                                </div>

                                <div className="dock_buttons">
                                    <CustomButton
                                        btnTitle="+ ADD TO CART"
                                        btnStyle="btn_navy_filled"
                                        btnSize="size_md"
                                        icon={<FaShoppingCart />}
                                        btnClick={handleAddToCart}
                                        className="cart_cta_btn"
                                    />
                                    <button
                                        type="button"
                                        className="enquire_icon_btn"
                                        onClick={() => setIsSampleModalOpen(true)}
                                        title="Enquire about this product"
                                        aria-label="Enquire about this product"
                                    >
                                        <FaEnvelope />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Sample Request Modal */}
            <CustomModal
                isOpen={isSampleModalOpen}
                onClose={() => setIsSampleModalOpen(false)}
                title={`Sample Request — ${product.name}`}
                headerSizeClassName="medium"
                bodyContent={
                    <form id="sampleReqForm" className="pdp_modal_form" onSubmit={handleSampleSubmit}>
                        <div className="modal_info_strip">
                            <strong>{product.sampleInfo.label}:</strong> {product.sampleInfo.priceText}
                        </div>
                        <div className="form_two_col">
                            <label>
                                <span>Full Name *</span>
                                <input
                                    type="text"
                                    required
                                    value={sampleForm.name}
                                    onChange={(e) =>
                                        setSampleForm((prev) => ({ ...prev, name: e.target.value }))
                                    }
                                    placeholder="Your full name"
                                />
                            </label>
                            <label>
                                <span>Business Email *</span>
                                <input
                                    type="email"
                                    required
                                    value={sampleForm.email}
                                    onChange={(e) =>
                                        setSampleForm((prev) => ({ ...prev, email: e.target.value }))
                                    }
                                    placeholder="you@company.com.au"
                                />
                            </label>
                        </div>
                        <label>
                            <span>Phone Number</span>
                            <input
                                type="tel"
                                value={sampleForm.phone}
                                onChange={(e) =>
                                    setSampleForm((prev) => ({ ...prev, phone: e.target.value }))
                                }
                                placeholder="04XX XXX XXX"
                            />
                        </label>
                        <label>
                            <span>Preferred Colour, Size &amp; Delivery Address</span>
                            <textarea
                                rows={3}
                                value={sampleForm.notes}
                                onChange={(e) =>
                                    setSampleForm((prev) => ({ ...prev, notes: e.target.value }))
                                }
                                placeholder={`Colour: ${selectedColor?.name || ""}, Qty, Postcode...`}
                            />
                        </label>
                    </form>
                }
                footerButtons={
                    <>
                        <CustomButton
                            btnTitle="Cancel"
                            btnStyle="btn_white_outline"
                            btnSize="size_sm"
                            btnClick={() => setIsSampleModalOpen(false)}
                        />
                        <CustomButton
                            btnTitle="Send Sample Request"
                            btnStyle="btn_navy_filled"
                            btnSize="size_sm"
                            btnClick={() => document.getElementById("sampleReqForm")?.requestSubmit()}
                        />
                    </>
                }
            />

            {/* Product Review Modal */}
            <CustomModal
                isOpen={isReviewModalOpen}
                onClose={() => setIsReviewModalOpen(false)}
                title={`Write a Review — ${product.name}`}
                headerSizeClassName="small"
                bodyContent={
                    <form id="reviewForm" className="pdp_modal_form" onSubmit={handleReviewSubmit}>
                        <div className="rating_picker">
                            <span>Your Rating:</span>
                            <div className="picker_stars">
                                {[1, 2, 3, 4, 5].map((n) => (
                                    <button
                                        key={n}
                                        type="button"
                                        onClick={() =>
                                            setReviewForm((prev) => ({ ...prev, rating: n }))
                                        }
                                    >
                                        <FaStar className={n <= reviewForm.rating ? "active" : ""} />
                                    </button>
                                ))}
                            </div>
                        </div>
                        <label>
                            <span>Your Name *</span>
                            <input
                                type="text"
                                required
                                value={reviewForm.name}
                                onChange={(e) =>
                                    setReviewForm((prev) => ({ ...prev, name: e.target.value }))
                                }
                                placeholder="Full name"
                            />
                        </label>
                        <label>
                            <span>Review *</span>
                            <textarea
                                rows={3}
                                required
                                value={reviewForm.comment}
                                onChange={(e) =>
                                    setReviewForm((prev) => ({ ...prev, comment: e.target.value }))
                                }
                                placeholder="Share your experience with quality, finish, or branding..."
                            />
                        </label>
                    </form>
                }
                footerButtons={
                    <>
                        <CustomButton
                            btnTitle="Cancel"
                            btnStyle="btn_white_outline"
                            btnSize="size_sm"
                            btnClick={() => setIsReviewModalOpen(false)}
                        />
                        <CustomButton
                            btnTitle="Submit Review"
                            btnStyle="btn_navy_filled"
                            btnSize="size_sm"
                            btnClick={() => document.getElementById("reviewForm")?.requestSubmit()}
                        />
                    </>
                }
            />
        </div>
    );
};