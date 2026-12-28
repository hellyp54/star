// src\components\pages\UserPanel\CartPage\index.jsx
import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "react-toastify";
import {
    FaChevronRight,
    FaChevronDown,
    FaTrashAlt,
    FaSyncAlt,
    FaEnvelope,
    FaShoppingBag,
    FaTag,
    FaTruck,
    FaLock,
    FaMinus,
    FaPlus,
    FaTimes,
    FaShieldAlt,
    FaCheckCircle,
    FaArrowRight,
    FaFilePdf,
    FaFileCode,
    FaImage,
    FaUpload,
    FaClock,
    FaPalette
} from "react-icons/fa";
import CustomButton from "../../../CustomCompos/CustomButton";
import CustomDropdown from "../../../CustomCompos/CustomDropdown";
import CustomModal from "../../../CustomCompos/CustomModal";
import ImageUploadCompo from "../../../CustomCompos/ImageUploadCompo";
import Loader from "../../../CustomCompos/Loader";
import { getImageUrl } from "../../../../api/auth";
import CartOffersSection from "./CartOffersSection";
import "./cartPage.scss";

const EASE = [0.16, 1, 0.3, 1];
const CART_STORAGE_KEY = "sp_cart_items";

const AU_STATES = [
    { label: "New South Wales (NSW)", value: "NSW", rate: 25.0 },
    { label: "Victoria (VIC)", value: "VIC", rate: 25.0 },
    { label: "Queensland (QLD)", value: "QLD", rate: 28.0 },
    { label: "South Australia (SA)", value: "SA", rate: 30.0 },
    { label: "Western Australia (WA)", value: "WA", rate: 35.0 },
    { label: "Australian Capital Territory (ACT)", value: "ACT", rate: 25.0 },
    { label: "Tasmania (TAS)", value: "TAS", rate: 34.0 },
    { label: "Northern Territory (NT)", value: "NT", rate: 40.0 }
];

const INITIAL_AVAILABLE_OFFERS = [
    {
        id: "OFF-101",
        title: "Wholesale Welcome 10%",
        code: "STAR10",
        discountType: "percentage",
        discountValue: 10,
        minOrderValue: 500,
        maxDiscount: 250,
        category: "All Categories",
        endDate: "31/03/2027",
        status: "Active",
        description: "10% off wholesale orders over $500 AUD across all ranges."
    },
    {
        id: "OFF-102",
        title: "Bulk Apparel Flat $50 Off",
        code: "SAVE50",
        discountType: "flat",
        discountValue: 50,
        minOrderValue: 750,
        maxDiscount: 50,
        category: "Clothing",
        endDate: "31/12/2026",
        status: "Active",
        description: "Flat $50 AUD instant voucher on corporate polos, tees, and hoodies."
    },
    {
        id: "OFF-105",
        title: "Express Drinkware Deal",
        code: "SIP12",
        discountType: "percentage",
        discountValue: 12,
        minOrderValue: 600,
        maxDiscount: 300,
        category: "Drinkware",
        endDate: "31/01/2027",
        status: "Active",
        description: "12% off laser-engraved insulated bottles and reusable coffee cups."
    },
    {
        id: "OFF-106",
        title: "Conference Bags Bonus",
        code: "BAGS15",
        discountType: "percentage",
        discountValue: 15,
        minOrderValue: 1500,
        maxDiscount: 400,
        category: "Bags",
        endDate: "28/02/2027",
        status: "Active",
        description: "15% off bulk orders over $1,500 AUD on branded backpacks and totes."
    }
];

const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-AU", {
        style: "currency",
        currency: "AUD",
        minimumFractionDigits: 2
    });

const getArtworkMeta = (artwork) => {
    if (!artwork) return null;
    const name = artwork.name || String(artwork.url || "").split("/").pop() || "Artwork File";
    const ext = name.split(".").pop().toLowerCase();
    const isPdf = ext === "pdf";
    const isVector = ["ai", "eps"].includes(ext);
    const isImage = ["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext);
    return {
        name,
        url: artwork.url ? getImageUrl(artwork.url) : "",
        ext: ext.toUpperCase(),
        isPdf,
        isVector,
        isImage
    };
};

export default function CartPage() {
    const navigate = useNavigate();

    // API-ready cart & offers state
    const [isLoading, setIsLoading] = useState(true);
    const [isUpdating, setIsUpdating] = useState(false);
    const [cartItems, setCartItems] = useState([]);
    const [availableOffers] = useState(INITIAL_AVAILABLE_OFFERS);
    const [selectedRemoveIds, setSelectedRemoveIds] = useState([]);

    // Accordions (Discounts & Shipping Estimator)
    const [discountOpen, setDiscountOpen] = useState(true);
    const [shippingOpen, setShippingOpen] = useState(false);

    // Discount / Coupon state
    const [couponInput, setCouponInput] = useState("");
    const [appliedCoupon, setAppliedCoupon] = useState(null);

    // Shipping estimator state
    const [shippingState, setShippingState] = useState("NSW");
    const [postcode, setPostcode] = useState("");
    const [shippingCost, setShippingCost] = useState(25.0);
    const [taxRate, setTaxRate] = useState(0);

    // Terms & Modals
    const [agreedTerms, setAgreedTerms] = useState(false);
    const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
    const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
    const [isClearModalOpen, setIsClearModalOpen] = useState(false);
    const [artworkModalItem, setArtworkModalItem] = useState(null);
    const [tempArtworkFiles, setTempArtworkFiles] = useState([]);
    const [quoteForm, setQuoteForm] = useState({
        name: "",
        email: "",
        phone: "",
        company: "",
        notes: ""
    });

    const persistCart = (nextItems) => {
        try {
            localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextItems));
            window.dispatchEvent(new Event("cartChange"));
        } catch {
            // ignore storage errors
        }
    };

    useEffect(() => {
        let isMounted = true;

        const fetchCartData = async () => {
            setIsLoading(true);
            try {
                /**
                 * REPLACE WITH YOUR GET API CALL:
                 * const { data } = await apiToken.get("/cart");
                 * setCartItems(data.items || []);
                 */
                let storedItems = null;
                try {
                    const parsed = JSON.parse(localStorage.getItem(CART_STORAGE_KEY));
                    if (Array.isArray(parsed) && parsed.length > 0) storedItems = parsed;
                } catch {
                    storedItems = null;
                }

                const fallbackCartItems = [
                    {
                        id: "cart-item-1",
                        sku: "X1003W",
                        name: "Basis Womens Hoodie",
                        supplierName: "Star Apparel",
                        productPath: "/clothing/hoodies-fleeces/brushed-fleece-corporate-hoodie",
                        image:
                            "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=600&q=85",
                        colour: "Ecru",
                        colourHex: "#e7e5e4",
                        size: "XS",
                        sizeBreakdown: [{ size: "XS", qty: 30 }],
                        decoration: "Embroidery (Left Chest)",
                        leadTime: "7–10 business days",
                        setupFee: 55.0,
                        artwork: {
                            name: "star-corporate-logo.ai",
                            url: ""
                        },
                        unitPrice: 33.41,
                        quantity: 30
                    }
                ];

                if (isMounted) {
                    setCartItems(storedItems || fallbackCartItems);
                    setShippingCost(25.0);
                    setTaxRate(0);
                }
            } finally {
                if (isMounted) setIsLoading(false);
            }
        };

        fetchCartData();
        return () => {
            isMounted = false;
        };
    }, []);

    // Live totals calculation
    const totalQuantity = useMemo(
        () => cartItems.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0),
        [cartItems]
    );

    const itemsSubTotal = useMemo(
        () =>
            cartItems.reduce(
                (sum, item) => sum + Number(item.unitPrice || 0) * Number(item.quantity || 0),
                0
            ),
        [cartItems]
    );

    const totalSetupFees = useMemo(
        () => cartItems.reduce((sum, item) => sum + Number(item.setupFee || 0), 0),
        [cartItems]
    );

    const subTotal = itemsSubTotal + totalSetupFees;

    const discountAmount = useMemo(() => {
        if (!appliedCoupon || subTotal <= 0) return 0;
        if (appliedCoupon.minOrderValue && subTotal < appliedCoupon.minOrderValue) return 0;

        if (appliedCoupon.type === "percent" || appliedCoupon.type === "percentage") {
            const raw = (subTotal * appliedCoupon.value) / 100;
            return appliedCoupon.maxDiscount ? Math.min(raw, appliedCoupon.maxDiscount) : raw;
        }
        return Math.min(appliedCoupon.value, subTotal);
    }, [appliedCoupon, subTotal]);

    const applyOfferObject = (offer) => {
        if (offer.minOrderValue && subTotal < offer.minOrderValue) {
            toast.warning(
                `Add ${formatCurrency(offer.minOrderValue - subTotal)} more to use ${offer.code}.`
            );
            return;
        }
        setCouponInput(offer.code);
        setAppliedCoupon({
            code: offer.code,
            type: offer.discountType,
            value: Number(offer.discountValue),
            minOrderValue: Number(offer.minOrderValue || 0),
            maxDiscount: offer.maxDiscount ? Number(offer.maxDiscount) : null,
            label: offer.title
        });
        toast.success(`Offer "${offer.code}" applied!`);
    };

    const handleApplyCoupon = (e) => {
        e.preventDefault();
        const code = couponInput.trim().toUpperCase();
        if (!code) {
            toast.warning("Please enter a discount code.");
            return;
        }
        const matched = availableOffers.find(
            (o) => o.code.toUpperCase() === code && o.status === "Active"
        );
        if (!matched) {
            toast.error("Invalid or expired promo code.");
            return;
        }
        applyOfferObject(matched);
    };

    const effectiveShipping = cartItems.length > 0 ? shippingCost : 0;
    const taxableBase = Math.max(0, subTotal - discountAmount + effectiveShipping);
    const taxAmount = taxableBase * taxRate;
    const grandTotal = Math.max(0, subTotal - discountAmount + effectiveShipping + taxAmount);

    const allSelected =
        cartItems.length > 0 && selectedRemoveIds.length === cartItems.length;

    // Handlers
    const handleToggleSelectAll = () => {
        if (allSelected) {
            setSelectedRemoveIds([]);
        } else {
            setSelectedRemoveIds(cartItems.map((i) => i.id));
        }
    };

    const handleToggleRemoveCheck = (id) => {
        setSelectedRemoveIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const handleQuantityChange = (id, nextQty) => {
        const cleanQty = Math.max(1, parseInt(nextQty, 10) || 1);
        setCartItems((prev) => {
            const updated = prev.map((item) =>
                item.id === id ? { ...item, quantity: cleanQty } : item
            );
            persistCart(updated);
            return updated;
        });
    };

    const handleRemoveSingleItem = (id, name) => {
        setCartItems((prev) => {
            const updated = prev.filter((item) => item.id !== id);
            persistCart(updated);
            return updated;
        });
        setSelectedRemoveIds((prev) => prev.filter((itemId) => itemId !== id));
        toast.info(`Removed "${name}" from your shopping cart.`);
    };

    const handleUpdateCart = async () => {
        setIsUpdating(true);
        try {
            if (selectedRemoveIds.length > 0) {
                setCartItems((prev) => {
                    const updated = prev.filter((item) => !selectedRemoveIds.includes(item.id));
                    persistCart(updated);
                    return updated;
                });
                setSelectedRemoveIds([]);
                toast.success("Selected items removed & shopping cart updated.");
            } else {
                persistCart(cartItems);
                toast.success("Shopping cart quantities updated.");
            }
        } finally {
            setIsUpdating(false);
        }
    };

    const handleConfirmClearCart = () => {
        setCartItems([]);
        persistCart([]);
        setSelectedRemoveIds([]);
        setAppliedCoupon(null);
        setCouponInput("");
        setIsClearModalOpen(false);
        toast.info("Shopping cart cleared.");
    };

    const handleOpenArtworkModal = (item) => {
        setArtworkModalItem(item);
        setTempArtworkFiles(item.artwork ? [item.artwork] : []);
    };

    const handleSaveItemArtwork = () => {
        if (!artworkModalItem) return;
        const first = tempArtworkFiles?.[0] || null;
        const nextArtwork = first
            ? {
                name:
                    first.name ||
                    first.file?.name ||
                    String(first.url || "").split("/").pop() ||
                    "Uploaded Artwork",
                url: first.url || ""
            }
            : null;

        setCartItems((prev) => {
            const updated = prev.map((item) =>
                item.id === artworkModalItem.id ? { ...item, artwork: nextArtwork } : item
            );
            persistCart(updated);
            return updated;
        });

        toast.success(nextArtwork ? "Artwork updated for cart item." : "Artwork removed from item.");
        setArtworkModalItem(null);
        setTempArtworkFiles([]);
    };

    const handleEstimateShipping = (e) => {
        e.preventDefault();
        if (!postcode.trim()) {
            toast.warning("Please enter your Australian postcode.");
            return;
        }
        const matchedState = AU_STATES.find((st) => st.value === shippingState);
        const calculatedRate = matchedState ? matchedState.rate : 25.0;
        setShippingCost(calculatedRate);
        toast.success(
            `Estimated shipping to ${shippingState} ${postcode}: ${formatCurrency(calculatedRate)}`
        );
    };

    const handleQuoteSubmit = (e) => {
        e.preventDefault();
        toast.success("Quote emailed! Our sales team will follow up shortly.");
        setIsQuoteModalOpen(false);
        setQuoteForm({ name: "", email: "", phone: "", company: "", notes: "" });
    };

    const handleCheckout = () => {
        if (cartItems.length === 0) {
            toast.warning("Your shopping cart is empty.");
            return;
        }
        if (!agreedTerms) {
            toast.warning("Please agree to the Terms of Service before proceeding to checkout.");
            return;
        }
        navigate("/checkout", {
            state: { cartItems, appliedCoupon, taxRate, shippingCost }
        });
    };

    if (isLoading) {
        return <Loader text="Loading your shopping cart..." />;
    }

    return (
        <div className="cart_page_wrapper">
            {/* Top Breadcrumb & Page Title Band */}
            <section className="cart_header_band">
                <div className="sp_container">
                    <motion.nav
                        className="cart_breadcrumb"
                        aria-label="Breadcrumb"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, ease: EASE }}
                    >
                        <Link to="/">Home</Link>
                        <FaChevronRight />
                        <span className="current">Shopping Cart</span>
                    </motion.nav>

                    <motion.div
                        className="cart_title_row"
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, ease: EASE }}
                    >
                        <div>
                            <span className="cart_kicker">Order Review</span>
                            <h1>Shopping Cart</h1>
                        </div>
                        <div className="cart_count_pill">
                            <FaShoppingBag />
                            <span>
                                <strong>{totalQuantity}</strong>{" "}
                                {totalQuantity === 1 ? "Unit" : "Units"} ({cartItems.length}{" "}
                                {cartItems.length === 1 ? "Line" : "Lines"})
                            </span>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Main Cart Content */}
            <section className="cart_body_section">
                <div className="sp_container">
                    {cartItems.length > 0 ? (
                        <div className="cart_layout_grid">
                            {/* LEFT COLUMN: Scannable Wholesale Item Cards, Actions & Accordions */}
                            <div className="cart_left_col">
                                {/* Bulk Selection Bar */}
                                <div className="cart_list_topbar">
                                    <label className="select_all_check">
                                        <input
                                            type="checkbox"
                                            checked={allSelected}
                                            onChange={handleToggleSelectAll}
                                        />
                                        <span className="custom_box" />
                                        <span>
                                            Select All ({cartItems.length}{" "}
                                            {cartItems.length === 1 ? "Product" : "Products"})
                                        </span>
                                    </label>

                                    {selectedRemoveIds.length > 0 && (
                                        <span className="selected_hint">
                                            {selectedRemoveIds.length} marked — click{" "}
                                            <strong>Update Cart</strong> to remove
                                        </span>
                                    )}
                                </div>

                                {/* 3-Zone Scannable Wholesale Product Cards */}
                                <div className="cart_cards_stack">
                                    <AnimatePresence initial={false}>
                                        {cartItems.map((item) => {
                                            const itemSetup = Number(item.setupFee || 0);
                                            const lineSubtotal =
                                                Number(item.unitPrice || 0) *
                                                Number(item.quantity || 0);
                                            const lineTotal = lineSubtotal + itemSetup;
                                            const isChecked = selectedRemoveIds.includes(item.id);
                                            const artMeta = getArtworkMeta(item.artwork);

                                            return (
                                                <motion.article
                                                    key={item.id}
                                                    layout
                                                    className={`cart_product_card ${isChecked ? "is_marked_remove" : ""
                                                        }`}
                                                    initial={{ opacity: 0, y: 16 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: -12, scale: 0.98 }}
                                                    transition={{ duration: 0.28, ease: EASE }}
                                                >
                                                    {/* ZONE 1: Top Identity Strip */}
                                                    <div className="card_top_strip">
                                                        <div className="top_strip_left">
                                                            <label
                                                                className="remove_checkbox"
                                                                title="Mark item to remove on cart update"
                                                            >
                                                                <input
                                                                    type="checkbox"
                                                                    checked={isChecked}
                                                                    onChange={() =>
                                                                        handleToggleRemoveCheck(item.id)
                                                                    }
                                                                />
                                                                <span className="custom_box" />
                                                            </label>

                                                            <span className="sku_badge">
                                                                SKU: <strong>{item.sku}</strong>
                                                            </span>

                                                            {item.supplierName && (
                                                                <span className="supplier_badge">
                                                                    {item.supplierName}
                                                                </span>
                                                            )}

                                                            {item.leadTime && (
                                                                <span className="lead_badge">
                                                                    <FaClock /> {item.leadTime}
                                                                </span>
                                                            )}
                                                        </div>

                                                        <button
                                                            type="button"
                                                            className="card_remove_btn"
                                                            onClick={() =>
                                                                handleRemoveSingleItem(
                                                                    item.id,
                                                                    item.name
                                                                )
                                                            }
                                                            aria-label={`Remove ${item.name}`}
                                                            title="Remove item"
                                                        >
                                                            <FaTrashAlt />
                                                            <span>Remove</span>
                                                        </button>
                                                    </div>

                                                    {/* ZONE 2: Main Body */}
                                                    <div className="card_main_body">
                                                        <div className="card_product_info">
                                                            <Link
                                                                to={item.productPath}
                                                                className="card_thumb_link"
                                                            >
                                                                <img
                                                                    src={item.image}
                                                                    alt={item.name}
                                                                    loading="lazy"
                                                                />
                                                            </Link>

                                                            <div className="card_info_content">
                                                                <Link
                                                                    to={item.productPath}
                                                                    className="card_product_title"
                                                                >
                                                                    {item.name}
                                                                </Link>

                                                                <div className="spec_chips_wrap">
                                                                    {item.colour && (
                                                                        <div className="spec_chip">
                                                                            <span className="chip_lbl">
                                                                                Colour
                                                                            </span>
                                                                            <strong className="chip_val with_dot">
                                                                                {item.colourHex && (
                                                                                    <i
                                                                                        className="color_dot"
                                                                                        style={{
                                                                                            backgroundColor:
                                                                                                item.colourHex
                                                                                        }}
                                                                                    />
                                                                                )}
                                                                                {item.colour}
                                                                            </strong>
                                                                        </div>
                                                                    )}

                                                                    {Array.isArray(item.sizeBreakdown) &&
                                                                        item.sizeBreakdown.length > 0 ? (
                                                                        <div className="spec_chip">
                                                                            <span className="chip_lbl">
                                                                                Sizes
                                                                            </span>
                                                                            <strong className="chip_val">
                                                                                {item.sizeBreakdown
                                                                                    .map(
                                                                                        (s) =>
                                                                                            `${s.size} (${s.qty})`
                                                                                    )
                                                                                    .join(" • ")}
                                                                            </strong>
                                                                        </div>
                                                                    ) : (
                                                                        item.size && (
                                                                            <div className="spec_chip">
                                                                                <span className="chip_lbl">
                                                                                    Size
                                                                                </span>
                                                                                <strong className="chip_val">
                                                                                    {item.size} (
                                                                                    {item.quantity})
                                                                                </strong>
                                                                            </div>
                                                                        )
                                                                    )}

                                                                    {item.decoration && (
                                                                        <div className="spec_chip">
                                                                            <span className="chip_lbl">
                                                                                <FaPalette /> Branding
                                                                            </span>
                                                                            <strong className="chip_val">
                                                                                {item.decoration}
                                                                                {itemSetup > 0 && (
                                                                                    <em>
                                                                                        {" "}
                                                                                        +
                                                                                        {formatCurrency(
                                                                                            itemSetup
                                                                                        )}{" "}
                                                                                        setup
                                                                                    </em>
                                                                                )}
                                                                            </strong>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Right Pricing & Quantity Dock */}
                                                        <div className="card_pricing_dock">
                                                            <div className="dock_metric">
                                                                <span className="dock_lbl">Unit Price</span>
                                                                <strong className="unit_val">
                                                                    {formatCurrency(item.unitPrice)}
                                                                </strong>
                                                            </div>

                                                            <div className="dock_metric">
                                                                <span className="dock_lbl">Quantity</span>
                                                                <div className="qty_stepper">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            handleQuantityChange(
                                                                                item.id,
                                                                                item.quantity - 1
                                                                            )
                                                                        }
                                                                        aria-label="Decrease quantity"
                                                                    >
                                                                        <FaMinus />
                                                                    </button>
                                                                    <input
                                                                        type="number"
                                                                        min="1"
                                                                        value={item.quantity}
                                                                        onChange={(e) =>
                                                                            handleQuantityChange(
                                                                                item.id,
                                                                                e.target.value
                                                                            )
                                                                        }
                                                                        aria-label={`Quantity for ${item.name}`}
                                                                    />
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            handleQuantityChange(
                                                                                item.id,
                                                                                item.quantity + 1
                                                                            )
                                                                        }
                                                                        aria-label="Increase quantity"
                                                                    >
                                                                        <FaPlus />
                                                                    </button>
                                                                </div>
                                                            </div>

                                                            <div className="dock_metric total_metric">
                                                                <span className="dock_lbl">Line Total</span>
                                                                <strong className="line_total_val">
                                                                    {formatCurrency(lineTotal)}
                                                                </strong>
                                                                {itemSetup > 0 && (
                                                                    <small className="incl_setup">
                                                                        incl. {formatCurrency(itemSetup)}{" "}
                                                                        setup
                                                                    </small>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* ZONE 3: Dedicated Full-Width Artwork Strip */}
                                                    <div className="card_artwork_footer">
                                                        {artMeta ? (
                                                            <>
                                                                <div className="artwork_info_left">
                                                                    <span className="art_thumb_ico">
                                                                        {artMeta.isImage &&
                                                                            artMeta.url ? (
                                                                            <img
                                                                                src={artMeta.url}
                                                                                alt={artMeta.name}
                                                                            />
                                                                        ) : artMeta.isPdf ? (
                                                                            <FaFilePdf className="pdf_ic" />
                                                                        ) : artMeta.isVector ? (
                                                                            <FaFileCode />
                                                                        ) : (
                                                                            <FaImage />
                                                                        )}
                                                                    </span>

                                                                    <div className="art_file_meta">
                                                                        <span className="art_status_tag">
                                                                            <FaCheckCircle /> Artwork
                                                                            Attached ({artMeta.ext})
                                                                        </span>
                                                                        {artMeta.url ? (
                                                                            <a
                                                                                href={artMeta.url}
                                                                                target="_blank"
                                                                                rel="noopener noreferrer"
                                                                                className="art_filename"
                                                                                title={artMeta.name}
                                                                            >
                                                                                {artMeta.name}
                                                                            </a>
                                                                        ) : (
                                                                            <strong
                                                                                className="art_filename"
                                                                                title={artMeta.name}
                                                                            >
                                                                                {artMeta.name}
                                                                            </strong>
                                                                        )}
                                                                    </div>
                                                                </div>

                                                                <button
                                                                    type="button"
                                                                    className="art_action_btn"
                                                                    onClick={() =>
                                                                        handleOpenArtworkModal(item)
                                                                    }
                                                                >
                                                                    <FaUpload />
                                                                    <span>Change Artwork</span>
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <div className="artwork_empty_left">
                                                                    <FaUpload />
                                                                    <span>
                                                                        No artwork attached yet — upload
                                                                        vector file (.ai, .eps, .pdf)
                                                                    </span>
                                                                </div>
                                                                <button
                                                                    type="button"
                                                                    className="art_action_btn primary_attach"
                                                                    onClick={() =>
                                                                        handleOpenArtworkModal(item)
                                                                    }
                                                                >
                                                                    <FaUpload />
                                                                    <span>Upload Artwork</span>
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </motion.article>
                                            );
                                        })}
                                    </AnimatePresence>
                                </div>

                                {/* 4-Button Cart Action Bar */}
                                <motion.div
                                    className="cart_actions_toolbar"
                                    initial={{ opacity: 0, y: 18 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: false, amount: "some" }}
                                    transition={{ duration: 0.45, ease: EASE }}
                                >
                                    <CustomButton
                                        btnTitle="Email a Quote"
                                        btnStyle="btn_white_outline"
                                        btnSize="size_sm"
                                        icon={<FaEnvelope />}
                                        btnClick={() => setIsQuoteModalOpen(true)}
                                        className="toolbar_btn"
                                    />
                                    <CustomButton
                                        btnTitle={
                                            selectedRemoveIds.length > 0
                                                ? `Update Cart (${selectedRemoveIds.length} marked)`
                                                : "Update Shopping Cart"
                                        }
                                        btnStyle="btn_navy_outline"
                                        btnSize="size_sm"
                                        icon={<FaSyncAlt />}
                                        isLoading={isUpdating}
                                        btnClick={handleUpdateCart}
                                        className="toolbar_btn"
                                    />
                                    <CustomButton
                                        btnTitle="Clear Shopping Cart"
                                        btnStyle="btn_danger_soft"
                                        btnSize="size_sm"
                                        icon={<FaTrashAlt />}
                                        btnClick={() => setIsClearModalOpen(true)}
                                        className="toolbar_btn"
                                    />
                                    <CustomButton
                                        btnTitle="Continue Shopping"
                                        btnStyle="btn_white_outline"
                                        btnSize="size_sm"
                                        icon={<FaShoppingBag />}
                                        btnClick={() => navigate("/all-products")}
                                        className="toolbar_btn"
                                    />
                                </motion.div>

                                {/* Accordion 1: Discounts and Vouchers + Responsive Offers Slider */}
                                <motion.div
                                    className="cart_accordion_card"
                                    initial={{ opacity: 0, y: 18 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: false, amount: "some" }}
                                    transition={{ duration: 0.45, ease: EASE }}
                                >
                                    <button
                                        type="button"
                                        className={`accordion_trigger ${discountOpen ? "open" : ""}`}
                                        onClick={() => setDiscountOpen((prev) => !prev)}
                                        aria-expanded={discountOpen}
                                    >
                                        <span className="trigger_left">
                                            <FaTag />
                                            <span>Discounts and Vouchers</span>
                                        </span>
                                        <FaChevronDown className="chev_icon" />
                                    </button>

                                    <AnimatePresence initial={false}>
                                        {discountOpen && (
                                            <motion.div
                                                className="accordion_panel"
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.25, ease: EASE }}
                                            >
                                                <div className="panel_inner">
                                                    <label className="field_caption" htmlFor="discountCodeInput">
                                                        Discount Code
                                                    </label>
                                                    <form
                                                        className="coupon_form_row"
                                                        onSubmit={handleApplyCoupon}
                                                    >
                                                        <input
                                                            id="discountCodeInput"
                                                            type="text"
                                                            placeholder="Enter voucher code (e.g. STAR10)"
                                                            value={couponInput}
                                                            onChange={(e) =>
                                                                setCouponInput(e.target.value)
                                                            }
                                                        />
                                                        <CustomButton
                                                            btnType="submit"
                                                            btnTitle="Apply Coupon"
                                                            btnStyle="btn_navy_filled"
                                                            btnSize="size_sm"
                                                            className="apply_coupon_btn"
                                                        />
                                                    </form>

                                                    {appliedCoupon && (
                                                        <div className="applied_coupon_chip">
                                                            <span className="chip_info">
                                                                <FaCheckCircle />
                                                                <strong>{appliedCoupon.code}</strong> —{" "}
                                                                {appliedCoupon.label}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setAppliedCoupon(null);
                                                                    setCouponInput("");
                                                                    toast.info("Coupon removed.");
                                                                }}
                                                                aria-label="Remove coupon"
                                                            >
                                                                <FaTimes />
                                                            </button>
                                                        </div>
                                                    )}

                                                    <CartOffersSection
                                                        offers={availableOffers}
                                                        subTotal={subTotal}
                                                        appliedCoupon={appliedCoupon}
                                                        onSelectOffer={applyOfferObject}
                                                        onRemoveOffer={() => {
                                                            setAppliedCoupon(null);
                                                            setCouponInput("");
                                                            toast.info("Offer removed.");
                                                        }}
                                                    />
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>

                                {/* Accordion 2: Estimate Shipping Cost */}
                                <motion.div
                                    className="cart_accordion_card"
                                    initial={{ opacity: 0, y: 18 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: false, amount: "some" }}
                                    transition={{ duration: 0.45, ease: EASE }}
                                >
                                    <button
                                        type="button"
                                        className={`accordion_trigger ${shippingOpen ? "open" : ""}`}
                                        onClick={() => setShippingOpen((prev) => !prev)}
                                        aria-expanded={shippingOpen}
                                    >
                                        <span className="trigger_left">
                                            <FaTruck />
                                            <span>Estimate Shipping Cost</span>
                                        </span>
                                        <FaChevronDown className="chev_icon" />
                                    </button>

                                    <AnimatePresence initial={false}>
                                        {shippingOpen && (
                                            <motion.div
                                                className="accordion_panel"
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.25, ease: EASE }}
                                            >
                                                <div className="panel_inner">
                                                    <form
                                                        className="shipping_est_form"
                                                        onSubmit={handleEstimateShipping}
                                                    >
                                                        <div className="shipping_inputs_grid">
                                                            <div className="input_group">
                                                                <label className="field_caption">
                                                                    Australian State / Territory
                                                                </label>
                                                                <CustomDropdown
                                                                    options={AU_STATES}
                                                                    value={shippingState}
                                                                    fieldName="shippingState"
                                                                    placeholder="Select State"
                                                                    onSelect={(_, val) =>
                                                                        setShippingState(val)
                                                                    }
                                                                />
                                                            </div>

                                                            <div className="input_group">
                                                                <label
                                                                    className="field_caption"
                                                                    htmlFor="shippingPostcode"
                                                                >
                                                                    Postcode
                                                                </label>
                                                                <input
                                                                    id="shippingPostcode"
                                                                    type="text"
                                                                    maxLength={6}
                                                                    placeholder="e.g. 2000"
                                                                    value={postcode}
                                                                    onChange={(e) =>
                                                                        setPostcode(e.target.value)
                                                                    }
                                                                />
                                                            </div>
                                                        </div>

                                                        <div className="shipping_submit_row">
                                                            <span className="shipping_hint">
                                                                Express Australia-wide courier delivery
                                                            </span>
                                                            <CustomButton
                                                                btnType="submit"
                                                                btnTitle="Calculate Shipping"
                                                                btnStyle="btn_navy_outline"
                                                                btnSize="size_sm"
                                                                className="btn_mobile_full"
                                                            />
                                                        </div>
                                                    </form>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            </div>

                            {/* RIGHT COLUMN: Sticky Order Summary & Checkout */}
                            <motion.aside
                                className="cart_summary_col"
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: false, amount: "some" }}
                                transition={{ duration: 0.5, ease: EASE }}
                            >
                                <div className="order_summary_card">
                                    <div className="summary_head">
                                        <h2>Order Summary</h2>
                                        <span>{totalQuantity} pcs</span>
                                    </div>

                                    <div className="summary_rows">
                                        <div className="summary_row">
                                            <span>Items Sub-Total:</span>
                                            <strong>{formatCurrency(itemsSubTotal)}</strong>
                                        </div>

                                        {totalSetupFees > 0 && (
                                            <div className="summary_row">
                                                <span>Branding Setup Fees:</span>
                                                <strong>{formatCurrency(totalSetupFees)}</strong>
                                            </div>
                                        )}

                                        {discountAmount > 0 && (
                                            <div className="summary_row discount_row">
                                                <span>Discount ({appliedCoupon.code}):</span>
                                                <strong>-{formatCurrency(discountAmount)}</strong>
                                            </div>
                                        )}

                                        <div className="summary_row">
                                            <span>Shipping:</span>
                                            <strong>{formatCurrency(effectiveShipping)}</strong>
                                        </div>

                                        <div className="summary_row">
                                            <span>Tax {Math.round(taxRate * 100)}%:</span>
                                            <strong>{formatCurrency(taxAmount)}</strong>
                                        </div>
                                    </div>

                                    <div className="summary_grand_total">
                                        <span>Total:</span>
                                        <strong>{formatCurrency(grandTotal)}</strong>
                                    </div>

                                    {/* Terms of Service Checkbox */}
                                    <div className="terms_agreement_box">
                                        <label className="terms_checkbox_label">
                                            <input
                                                type="checkbox"
                                                checked={agreedTerms}
                                                onChange={(e) => setAgreedTerms(e.target.checked)}
                                            />
                                            <span className="terms_text">
                                                I agree with the terms of service and I adhere to them
                                                unconditionally{" "}
                                                <button
                                                    type="button"
                                                    className="read_terms_link"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        setIsTermsModalOpen(true);
                                                    }}
                                                >
                                                    (read)
                                                </button>
                                            </span>
                                        </label>
                                    </div>

                                    <CustomButton
                                        btnTitle="CHECKOUT"
                                        btnStyle="btn_navy_filled"
                                        btnSize="size_md"
                                        icon={<FaLock />}
                                        btnClick={handleCheckout}
                                        className="btn_w_100 checkout_cta_btn"
                                    />

                                    <div className="summary_trust_foot">
                                        <span>
                                            <FaShieldAlt /> 100% Product Quality Guarantee
                                        </span>
                                        <span>
                                            <FaTruck /> Fast Australia-Wide Dispatch
                                        </span>
                                    </div>
                                </div>
                            </motion.aside>
                        </div>
                    ) : (
                        /* Empty Cart State */
                        <motion.div
                            className="empty_cart_card"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.45, ease: EASE }}
                        >
                            <span className="empty_bag_icon">
                                <FaShoppingBag />
                            </span>
                            <h2>Your Shopping Cart is Empty</h2>
                            <p>
                                Explore our Australian wholesale promotional range of custom bags,
                                branded apparel, drinkware, and event merchandise.
                            </p>
                            <CustomButton
                                btnTitle="Continue Shopping"
                                btnStyle="btn_navy_filled"
                                btnSize="size_md"
                                icon={<FaArrowRight />}
                                iconPosition="right"
                                btnClick={() => navigate("/all-products")}
                            />
                        </motion.div>
                    )}
                </div>
            </section>

            {/* Upload / Update Item Artwork Modal */}
            <CustomModal
                isOpen={Boolean(artworkModalItem)}
                onClose={() => {
                    setArtworkModalItem(null);
                    setTempArtworkFiles([]);
                }}
                title={
                    artworkModalItem
                        ? `Artwork — ${artworkModalItem.name} (${artworkModalItem.sku})`
                        : "Upload Artwork"
                }
                headerSizeClassName="medium"
                bodyContent={
                    <div className="cart_artwork_modal_body">
                        <p className="art_modal_hint">
                            Upload vector artwork in <strong>.ai</strong>, <strong>.eps</strong>, or{" "}
                            <strong>.pdf</strong> format (or high-res image for digitising).
                        </p>
                        <ImageUploadCompo
                            isMultipleUpload={false}
                            imgType="artwork"
                            acceptPdf={true}
                            acceptVector={true}
                            useAuthToken={false}
                            value={tempArtworkFiles}
                            onChange={(files) => setTempArtworkFiles(files)}
                            helperLabel="Upload or replace artwork file"
                        />
                    </div>
                }
                footerButtons={
                    <>
                        <CustomButton
                            btnTitle="Cancel"
                            btnStyle="btn_white_outline"
                            btnSize="size_sm"
                            btnClick={() => {
                                setArtworkModalItem(null);
                                setTempArtworkFiles([]);
                            }}
                        />
                        <CustomButton
                            btnTitle="Save Artwork"
                            btnStyle="btn_navy_filled"
                            btnSize="size_sm"
                            btnClick={handleSaveItemArtwork}
                        />
                    </>
                }
            />

            {/* Email a Quote Modal */}
            <CustomModal
                isOpen={isQuoteModalOpen}
                onClose={() => setIsQuoteModalOpen(false)}
                title="Email a Wholesale Quote"
                headerSizeClassName="medium"
                bodyContent={
                    <form id="cartQuoteForm" className="cart_modal_form" onSubmit={handleQuoteSubmit}>
                        <div className="quote_cart_digest">
                            <span>
                                <strong>{cartItems.length}</strong> Product Line(s) &bull;{" "}
                                <strong>{totalQuantity}</strong> Total Units
                            </span>
                            <strong>Est. {formatCurrency(grandTotal)}</strong>
                        </div>

                        <div className="form_two_col">
                            <label>
                                <span>Full Name *</span>
                                <input
                                    type="text"
                                    required
                                    value={quoteForm.name}
                                    onChange={(e) =>
                                        setQuoteForm((prev) => ({ ...prev, name: e.target.value }))
                                    }
                                    placeholder="Your full name"
                                />
                            </label>
                            <label>
                                <span>Business Email *</span>
                                <input
                                    type="email"
                                    required
                                    value={quoteForm.email}
                                    onChange={(e) =>
                                        setQuoteForm((prev) => ({ ...prev, email: e.target.value }))
                                    }
                                    placeholder="you@company.com.au"
                                />
                            </label>
                        </div>

                        <div className="form_two_col">
                            <label>
                                <span>Phone Number</span>
                                <input
                                    type="tel"
                                    value={quoteForm.phone}
                                    onChange={(e) =>
                                        setQuoteForm((prev) => ({ ...prev, phone: e.target.value }))
                                    }
                                    placeholder="04XX XXX XXX"
                                />
                            </label>
                            <label>
                                <span>Company / Organisation</span>
                                <input
                                    type="text"
                                    value={quoteForm.company}
                                    onChange={(e) =>
                                        setQuoteForm((prev) => ({ ...prev, company: e.target.value }))
                                    }
                                    placeholder="Organisation name"
                                />
                            </label>
                        </div>

                        <label>
                            <span>Delivery Deadline / Branding Notes</span>
                            <textarea
                                rows={3}
                                value={quoteForm.notes}
                                onChange={(e) =>
                                    setQuoteForm((prev) => ({ ...prev, notes: e.target.value }))
                                }
                                placeholder="Share required event date, artwork details, or delivery postcode..."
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
                            btnClick={() => setIsQuoteModalOpen(false)}
                        />
                        <CustomButton
                            btnTitle="Send Quote to Email"
                            btnStyle="btn_navy_filled"
                            btnSize="size_sm"
                            btnClick={() => document.getElementById("cartQuoteForm")?.requestSubmit()}
                        />
                    </>
                }
            />

            {/* Clear Cart Confirmation Modal */}
            <CustomModal
                isOpen={isClearModalOpen}
                onClose={() => setIsClearModalOpen(false)}
                title="Clear Shopping Cart?"
                headerSizeClassName="small"
                bodyContent={
                    <p className="confirm_clear_copy">
                        Are you sure you want to remove all <strong>{totalQuantity}</strong> item(s)
                        from your shopping cart? This action cannot be undone.
                    </p>
                }
                footerButtons={
                    <>
                        <CustomButton
                            btnTitle="Keep Items"
                            btnStyle="btn_white_outline"
                            btnSize="size_sm"
                            btnClick={() => setIsClearModalOpen(false)}
                        />
                        <CustomButton
                            btnTitle="Yes, Clear Cart"
                            btnStyle="btn_danger_filled"
                            btnSize="size_sm"
                            btnClick={handleConfirmClearCart}
                        />
                    </>
                }
            />

            {/* Terms of Service Modal */}
            <CustomModal
                isOpen={isTermsModalOpen}
                onClose={() => setIsTermsModalOpen(false)}
                title="Terms of Service — Star Promotional Products"
                headerSizeClassName="medium"
                bodyContent={
                    <div className="terms_modal_content">
                        <p>
                            By placing an order with <strong>Star Promotional Products</strong>, you
                            agree to our standard wholesale production, artwork approval, and Australian
                            freight terms.
                        </p>
                        <ul>
                            <li>
                                Custom-branded orders enter production only after written approval of
                                digital artwork proofs.
                            </li>
                            <li>
                                Shipping estimates apply to metro and regional Australian hubs; rush
                                deadlines can be arranged via 1300 853 435.
                            </li>
                            <li>
                                Plain stock returns are accepted within 14 days in original unused
                                packaging; decorated goods are covered under our 100% Product Quality
                                Guarantee.
                            </li>
                        </ul>
                    </div>
                }
                footerButtons={
                    <CustomButton
                        btnTitle="I Understand"
                        btnStyle="btn_navy_filled"
                        btnSize="size_sm"
                        btnClick={() => {
                            setAgreedTerms(true);
                            setIsTermsModalOpen(false);
                        }}
                    />
                }
            />
        </div>
    );
};