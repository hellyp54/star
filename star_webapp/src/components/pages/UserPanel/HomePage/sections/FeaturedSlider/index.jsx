// src\components\pages\UserPanel\HomePage\sections\FeaturedSlider\index.jsx
import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
    FaChevronLeft,
    FaChevronRight,
    FaArrowRight,
    FaCheck,
    FaPalette,
    FaLayerGroup,
    FaClock,
    FaBoxOpen,
    FaFire
} from "react-icons/fa";
import CustomButton from "../../../../../CustomCompos/CustomButton";
import "./featuredSlider.scss";

const EASE = [0.16, 1, 0.3, 1];

const CATEGORY_TABS = [
    { label: "Bags", slug: "bags" },
    { label: "Drinkware", slug: "drinkware" },
    { label: "Clothing", slug: "clothing" },
    { label: "Headwear", slug: "headwear" },
    { label: "Tech", slug: "more-products/tech-powerbanks" }
];

export default function FeaturedSlider() {
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [activeFilter, setActiveFilter] = useState("Bags");
    const [activeIndex, setActiveIndex] = useState(0);
    const [selectedColorIdx, setSelectedColorIdx] = useState(0);
    const [direction, setDirection] = useState(1);
    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        // Replace with your GET API call: const { data } = await apiNoToken.get("/products/bestsellers");
        setProducts([
            /* ================= BAGS ================= */
            {
                id: "calico-tote",
                slug: "colourful-calico-tote-bag",
                categorySlug: "bags",
                subCategorySlug: "tote-bags",
                filterGroup: "Bags",
                category: "Bags • Best Seller",
                name: "Colourful Calico Tote Bag",
                fromPrice: 3.69,
                moqText: "MOQ: 100 units",
                colourCountLabel: "11 colours",
                summary:
                    "Lightweight 140gsm cotton calico tote in vibrant campaign colours with a wide print area ideal for expos, retail, and giveaways.",
                specs: {
                    printMethod: "Screen Print / Supacolour",
                    specDetail: "140gsm Cotton • Long Handles",
                    moq: "Min. 100 Units",
                    turnaround: "3–5 Business Days"
                },
                colors: [
                    { name: "Hot Pink", hex: "#ec4899" },
                    { name: "Corporate Navy", hex: "#0B1F3A" },
                    { name: "Natural Ecru", hex: "#e7e5e4" }
                ],
                highlights: ["11 Vibrant Colours", "Eco Reusable Cotton", "Wholesale Bulk Pricing"],
                image:
                    "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=85"
            },
            {
                id: "mulan-juco",
                slug: "mulan-juco-shopping-bag",
                categorySlug: "bags",
                subCategorySlug: "tote-bags",
                filterGroup: "Bags",
                category: "Bags • Best Seller",
                name: "Mulan Juco Shopping Bag",
                fromPrice: 7.69,
                moqText: "MOQ: 50 units",
                colourCountLabel: "1 colour",
                summary:
                    "Premium natural Juco (jute-cotton blend) gusseted shopping bag delivering a refined, sustainable retail look with crisp branding.",
                specs: {
                    printMethod: "Screen Print / Transfer",
                    specDetail: "Natural Juco Blend • Gusseted",
                    moq: "Min. 50 Units",
                    turnaround: "4–6 Business Days"
                },
                colors: [{ name: "Natural Juco", hex: "#d6c5a9" }],
                highlights: ["Sustainable Juco Blend", "Structured Base", "High-Impact Print Area"],
                image:
                    "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=85"
            },
            {
                id: "sumo-cooler",
                slug: "sumo-cooler-lunch-bag",
                categorySlug: "bags",
                subCategorySlug: "cooler-bags",
                filterGroup: "Bags",
                category: "Bags • Best Seller",
                name: "Sumo Cooler Lunch Bag",
                fromPrice: 4.4,
                moqText: "MOQ: 100 units",
                colourCountLabel: "9 colours",
                summary:
                    "Insulated fold-over promotional lunch cooler bag with PEVA thermal lining—perfect for staff onboarding, schools, and food campaigns.",
                specs: {
                    printMethod: "Screen Print / Digital",
                    specDetail: "Insulated PEVA • Velcro Top",
                    moq: "Min. 100 Units",
                    turnaround: "4–6 Business Days"
                },
                colors: [
                    { name: "Crisp White", hex: "#f8fafc" },
                    { name: "Classic Black", hex: "#0f172a" },
                    { name: "Forest Green", hex: "#1B5E3F" }
                ],
                highlights: ["9 Colour Options", "Thermal Insulated", "Fast AU Dispatch"],
                image:
                    "https://images.unsplash.com/photo-1581605405669-fcdf81165afa?auto=format&fit=crop&w=900&q=85"
            },
            {
                id: "aeronaut-25",
                slug: "aeronaut-backpack-25",
                categorySlug: "bags",
                subCategorySlug: "backpacks",
                filterGroup: "Bags",
                category: "Bags • Best Seller",
                name: "Aeronaut Backpack 25",
                fromPrice: 42.0,
                moqText: "MOQ: 25 units",
                colourCountLabel: "3 colours",
                summary:
                    "Structured 25L corporate backpack designed for daily commutes and interstate travel with a dedicated 16-inch laptop compartment.",
                specs: {
                    printMethod: "Screen Print / Embroidery",
                    specDetail: "25 Litres • 16\" Laptop",
                    moq: "Min. 25 Units",
                    turnaround: "5–7 Business Days"
                },
                colors: [
                    { name: "Obsidian Black", hex: "#111827" },
                    { name: "Corporate Navy", hex: "#0B1F3A" },
                    { name: "Slate Charcoal", hex: "#475569" }
                ],
                highlights: ["Large Branding Canvas", "Padded Laptop Sleeve", "Executive Gifting"],
                image:
                    "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=900&q=85"
            },

            /* ================= DRINKWARE ================= */
            {
                id: "summit-bottle",
                slug: "summit-vacuum-insulated-bottle-750ml",
                categorySlug: "drinkware",
                subCategorySlug: "insulated-bottles",
                filterGroup: "Drinkware",
                category: "Drinkware • Best Seller",
                name: "Summit Vacuum Bottle 750ml",
                fromPrice: 14.2,
                moqText: "MOQ: 50 units",
                colourCountLabel: "8 colours",
                summary:
                    "Double-wall stainless steel insulated bottle keeping drinks cold for 24 hours with crisp 360-degree rotary print or laser engraving.",
                specs: {
                    printMethod: "Laser Engrave / Rotary Print",
                    specDetail: "750ml • Double-Wall Steel",
                    moq: "Min. 50 Units",
                    turnaround: "4–6 Business Days"
                },
                colors: [
                    { name: "Corporate Navy", hex: "#0B1F3A" },
                    { name: "Forest Green", hex: "#1B5E3F" },
                    { name: "Matte Black", hex: "#0f172a" }
                ],
                highlights: ["BPA-Free Stainless", "24h Cold Retention", "Gift Box Included"],
                image:
                    "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=85"
            },
            {
                id: "barista-cup",
                slug: "barista-reusable-coffee-cup-350ml",
                categorySlug: "drinkware",
                subCategorySlug: "coffee-cups",
                filterGroup: "Drinkware",
                category: "Drinkware • Best Seller",
                name: "Barista Reusable Coffee Cup",
                fromPrice: 8.95,
                moqText: "MOQ: 50 units",
                colourCountLabel: "10 colours",
                summary:
                    "Barista-standard 350ml reusable coffee cup with heat-resistant silicone band and splash-proof flip lid for daily office exposure.",
                specs: {
                    printMethod: "Pad Print / Silicone Band",
                    specDetail: "350ml • Fits Coffee Machines",
                    moq: "Min. 50 Units",
                    turnaround: "3–5 Business Days"
                },
                colors: [
                    { name: "Charcoal", hex: "#334155" },
                    { name: "Star Gold", hex: "#F5B800" },
                    { name: "Crisp White", hex: "#f8fafc" }
                ],
                highlights: ["10 Mix & Match Colours", "Eco-Friendly Daily Use", "Low MOQ"],
                image:
                    "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=85"
            },

            /* ================= CLOTHING ================= */
            {
                id: "academy-polo",
                slug: "academy-womens-short-sleeve-polo",
                categorySlug: "clothing",
                subCategorySlug: "polo-shirts",
                filterGroup: "Clothing",
                category: "Clothing • Best Seller",
                name: "Academy Womens Short Sleeve Polo",
                fromPrice: 24.28,
                moqText: "MOQ: 25 units",
                colourCountLabel: "6 colours",
                summary:
                    "BIZ COOL™ 155gsm breathable polyester polo with UPF 50+ sun protection, contrast shoulder detailing, and easy-care durability.",
                specs: {
                    printMethod: "Embroidery / Screen Print",
                    specDetail: "155gsm BIZ COOL™ • UPF 50+",
                    moq: "Min. 25 Units",
                    turnaround: "5–7 Business Days"
                },
                colors: [
                    { name: "Corporate Navy", hex: "#0B1F3A" },
                    { name: "Royal Blue", hex: "#1e3a8a" },
                    { name: "Classic Black", hex: "#000000" }
                ],
                highlights: ["Sizes 8 to 24", "Breathable Anti-Fade", "Corporate Uniform Ready"],
                image:
                    "https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?auto=format&fit=crop&w=900&q=85"
            },
            {
                id: "basis-hoodie",
                slug: "basis-womens-hoodie",
                categorySlug: "clothing",
                subCategorySlug: "hoodies-fleeces",
                filterGroup: "Clothing",
                category: "Clothing • Best Seller",
                name: "Basis Womens Hoodie",
                fromPrice: 33.41,
                moqText: "MOQ: 20 units",
                colourCountLabel: "5 colours",
                summary:
                    "Heavyweight cotton-rich brushed fleece hoodie tailored for team apparel, university merch, and winter promotional campaigns.",
                specs: {
                    printMethod: "Screen Print / Embroidery",
                    specDetail: "320gsm Brushed Fleece",
                    moq: "Min. 20 Units",
                    turnaround: "5–7 Business Days"
                },
                colors: [
                    { name: "Ecru Cream", hex: "#e7e5e4" },
                    { name: "Corporate Navy", hex: "#0B1F3A" },
                    { name: "Slate Grey", hex: "#64748b" }
                ],
                highlights: ["Soft Brushed Interior", "Chest & Back Print Ready", "Wholesale Breaks"],
                image:
                    "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85"
            },

            /* ================= HEADWEAR ================= */
            {
                id: "structured-cap",
                slug: "structured-6-panel-corporate-cap",
                categorySlug: "headwear",
                subCategorySlug: "baseball-caps",
                filterGroup: "Headwear",
                category: "Headwear • Best Seller",
                name: "Structured 6-Panel Corporate Cap",
                fromPrice: 6.85,
                moqText: "MOQ: 50 units",
                colourCountLabel: "14 colours",
                summary:
                    "Heavy brushed cotton 6-panel cap with pre-curved peak, embroidered eyelets, and adjustable metal buckle for crisp front embroidery.",
                specs: {
                    printMethod: "3D Embroidery / Patch",
                    specDetail: "Heavy Brushed Cotton",
                    moq: "Min. 50 Units",
                    turnaround: "4–6 Business Days"
                },
                colors: [
                    { name: "Crimson Red", hex: "#C8102E" },
                    { name: "Corporate Navy", hex: "#0B1F3A" },
                    { name: "Classic Black", hex: "#0f172a" }
                ],
                highlights: ["14 Colour Choices", "High-Stitch Embroidery", "Event & Team Favourite"],
                image:
                    "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=900&q=85"
            },
            {
                id: "bucket-hat",
                slug: "reversible-event-bucket-hat",
                categorySlug: "headwear",
                subCategorySlug: "bucket-hats",
                filterGroup: "Headwear",
                category: "Headwear • Best Seller",
                name: "Event Sun-Safe Bucket Hat",
                fromPrice: 7.45,
                moqText: "MOQ: 50 units",
                colourCountLabel: "8 colours",
                summary:
                    "UPF 50+ cotton twill bucket hat designed for Australian outdoor festivals, school carnivals, and summer brand activations.",
                specs: {
                    printMethod: "Embroidery / Supacolour",
                    specDetail: "100% Cotton Twill • UPF 50+",
                    moq: "Min. 50 Units",
                    turnaround: "4–6 Business Days"
                },
                colors: [
                    { name: "Corporate Navy", hex: "#0B1F3A" },
                    { name: "Forest Green", hex: "#1B5E3F" },
                    { name: "Sand", hex: "#d6c5a9" }
                ],
                highlights: ["UPF 50+ Rated", "Breathable Eyelets", "Full-Wrap Branding"],
                image:
                    "https://images.unsplash.com/photo-1575428652377-a2d80e2277fc?auto=format&fit=crop&w=900&q=85"
            },

            /* ================= TECH ================= */
            {
                id: "slim-powerbank",
                slug: "slim-10000mah-wireless-powerbank",
                categorySlug: "more-products",
                subCategorySlug: "tech-powerbanks",
                filterGroup: "Tech",
                category: "Tech • Best Seller",
                name: "Slim 10,000mAh Powerbank",
                fromPrice: 22.9,
                moqText: "MOQ: 25 units",
                colourCountLabel: "4 colours",
                summary:
                    "Compact USB-C fast-charging 10,000mAh powerbank with dual output ports and an illuminated or full-colour corporate logo surface.",
                specs: {
                    printMethod: "Full-Colour Digital / Laser",
                    specDetail: "10,000mAh • USB-C PD",
                    moq: "Min. 25 Units",
                    turnaround: "5–7 Business Days"
                },
                colors: [
                    { name: "Matte Black", hex: "#0f172a" },
                    { name: "Corporate Navy", hex: "#0B1F3A" },
                    { name: "Silver", hex: "#cbd5e1" }
                ],
                highlights: ["Australian Safety Certified", "USB-C Cable Included", "Executive Tech Gift"],
                image:
                    "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=900&q=85"
            },
            {
                id: "wireless-earbuds",
                slug: "executive-wireless-earbuds-case",
                categorySlug: "more-products",
                subCategorySlug: "tech-powerbanks",
                filterGroup: "Tech",
                category: "Tech • Best Seller",
                name: "Executive Wireless Earbuds",
                fromPrice: 29.5,
                moqText: "MOQ: 25 units",
                colourCountLabel: "2 colours",
                summary:
                    "Bluetooth 5.3 wireless earbuds housed in a sleek rechargeable pocket case with crisp front-lid logo branding.",
                specs: {
                    printMethod: "Pad Print / Direct Digital",
                    specDetail: "Bluetooth 5.3 • 20h Playtime",
                    moq: "Min. 25 Units",
                    turnaround: "5–7 Business Days"
                },
                colors: [
                    { name: "Pearl White", hex: "#f8fafc" },
                    { name: "Matte Black", hex: "#0f172a" }
                ],
                highlights: ["Presentation Gift Box", "High-Retention Tech Item", "Wholesale Pricing"],
                image:
                    "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=85"
            }
        ]);
    }, []);

    const visibleProducts = useMemo(
        () => products.filter((p) => p.filterGroup === activeFilter),
        [products, activeFilter]
    );

    const activeTabObj =
        CATEGORY_TABS.find((t) => t.label === activeFilter) || CATEGORY_TABS[0];

    const safeIndex = visibleProducts.length > 0 ? activeIndex % visibleProducts.length : 0;
    const activeProduct = visibleProducts[safeIndex];
    const activeColor = activeProduct?.colors[selectedColorIdx] || activeProduct?.colors[0];

    const goNext = () => {
        if (visibleProducts.length <= 1) return;
        setDirection(1);
        setSelectedColorIdx(0);
        setActiveIndex((prev) => (prev + 1) % visibleProducts.length);
    };

    const goPrev = () => {
        if (visibleProducts.length <= 1) return;
        setDirection(-1);
        setSelectedColorIdx(0);
        setActiveIndex((prev) => (prev - 1 + visibleProducts.length) % visibleProducts.length);
    };

    const handleFilterChange = (tabLabel) => {
        setActiveFilter(tabLabel);
        setActiveIndex(0);
        setSelectedColorIdx(0);
    };

    useEffect(() => {
        if (isPaused || visibleProducts.length <= 1) return;
        const timer = setInterval(() => {
            setDirection(1);
            setSelectedColorIdx(0);
            setActiveIndex((prev) => (prev + 1) % visibleProducts.length);
        }, 5500);
        return () => clearInterval(timer);
    }, [isPaused, visibleProducts.length]);

    if (!activeProduct) return null;

    return (
        <section
            id="featured-bags"
            className="featured_range_section"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            <div className="sp_container">
                {/* Header + Category Filter Pills */}
                <motion.div
                    className="range_header_row"
                    initial={{ opacity: 0, y: 26 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: "some" }}
                    transition={{ duration: 0.6, ease: EASE }}
                >
                    <div>
                        <span className="minimal_label">Featured Range</span>
                        <h2>Best Sellers</h2>
                    </div>

                    <div className="range_controls_wrap">
                        <div className="filter_tabs" role="tablist">
                            {CATEGORY_TABS.map((tab) => (
                                <button
                                    key={tab.label}
                                    type="button"
                                    role="tab"
                                    aria-selected={activeFilter === tab.label}
                                    className={`filter_tab ${activeFilter === tab.label ? "active" : ""}`}
                                    onClick={() => handleFilterChange(tab.label)}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        <div className="nav_arrows">
                            <button type="button" onClick={goPrev} aria-label="Previous product">
                                <FaChevronLeft />
                            </button>
                            <span className="counter">
                                0{safeIndex + 1} / 0{visibleProducts.length}
                            </span>
                            <button type="button" onClick={goNext} aria-label="Next product">
                                <FaChevronRight />
                            </button>
                        </div>
                    </div>
                </motion.div>

                {/* Main Interactive Showcase Stage */}
                <motion.div
                    className="showcase_card"
                    initial={{ opacity: 0, y: 28 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: "some" }}
                    transition={{ duration: 0.6, ease: EASE }}
                >
                    {/* Visual Column */}
                    <div className="showcase_visual">
                        <div className="visual_stage_inner">
                            <span className="bestseller_ribbon">
                                <FaFire /> BEST SELLER
                            </span>
                            <span
                                className="color_aura"
                                style={{ background: activeColor.hex }}
                                aria-hidden="true"
                            />
                            <AnimatePresence mode="wait" custom={direction}>
                                <motion.div
                                    key={activeProduct.id}
                                    className="product_frame"
                                    initial={{
                                        opacity: 0,
                                        x: direction * 36,
                                        rotate: direction * 2,
                                        scale: 0.95
                                    }}
                                    animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
                                    exit={{
                                        opacity: 0,
                                        x: direction * -36,
                                        rotate: direction * -2,
                                        scale: 0.95
                                    }}
                                    transition={{ duration: 0.42, ease: EASE }}
                                >
                                    <img src={activeProduct.image} alt={activeProduct.name} />
                                </motion.div>
                            </AnimatePresence>

                            <div className="stage_meta_footer">
                                <div className="live_swatch_badge">
                                    <span
                                        className="swatch_dot"
                                        style={{ background: activeColor.hex }}
                                    />
                                    <span>Finish: {activeColor.name}</span>
                                </div>
                                <span className="colour_count_pill">
                                    {activeProduct.colourCountLabel}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Details & Interactive Specs Column */}
                    <div className="showcase_info">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeProduct.id}
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -12 }}
                                transition={{ duration: 0.35, ease: EASE }}
                            >
                                <div className="info_top_badges">
                                    <span className="category_badge">{activeProduct.category}</span>
                                    <span className="price_callout">
                                        From <strong>${activeProduct.fromPrice.toFixed(2)}</strong>{" "}
                                        <small>ex. GST</small>
                                    </span>
                                </div>

                                <h3>{activeProduct.name}</h3>
                                <p className="bag_desc">{activeProduct.summary}</p>

                                {/* Interactive Color Swatches */}
                                <div className="swatch_picker_row">
                                    <span className="picker_label">
                                        Available Finishes ({activeProduct.colourCountLabel}):
                                    </span>
                                    <div className="swatches">
                                        {activeProduct.colors.map((col, idx) => (
                                            <button
                                                key={col.name}
                                                type="button"
                                                className={`swatch_btn ${idx === selectedColorIdx ? "active" : ""
                                                    }`}
                                                onClick={() => setSelectedColorIdx(idx)}
                                                title={col.name}
                                                aria-label={col.name}
                                            >
                                                <span style={{ background: col.hex }} />
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* 4-Cell Quick Specs Grid */}
                                <div className="specs_mini_grid">
                                    <div className="spec_box">
                                        <FaPalette />
                                        <div>
                                            <span>Branding</span>
                                            <strong>{activeProduct.specs.printMethod}</strong>
                                        </div>
                                    </div>
                                    <div className="spec_box">
                                        <FaLayerGroup />
                                        <div>
                                            <span>Specification</span>
                                            <strong>{activeProduct.specs.specDetail}</strong>
                                        </div>
                                    </div>
                                    <div className="spec_box">
                                        <FaBoxOpen />
                                        <div>
                                            <span>Order Qty</span>
                                            <strong>{activeProduct.specs.moq}</strong>
                                        </div>
                                    </div>
                                    <div className="spec_box">
                                        <FaClock />
                                        <div>
                                            <span>Turnaround</span>
                                            <strong>{activeProduct.specs.turnaround}</strong>
                                        </div>
                                    </div>
                                </div>

                                <ul className="highlights_inline">
                                    {activeProduct.highlights.map((h) => (
                                        <li key={h}>
                                            <FaCheck /> {h}
                                        </li>
                                    ))}
                                </ul>

                                <div className="showcase_actions">
                                    <CustomButton
                                        btnTitle="Explore Product"
                                        btnStyle="btn_gold_filled"
                                        btnSize="size_md"
                                        icon={<FaArrowRight />}
                                        iconPosition="right"
                                        btnClick={() =>
                                            navigate(
                                                `/${activeProduct.categorySlug}/${activeProduct.subCategorySlug}/${activeProduct.slug}`
                                            )
                                        }
                                        className="btn_mobile_full"
                                    />
                                    <CustomButton
                                        btnTitle={`Shop All ${activeFilter}`}
                                        btnStyle="btn_white_outline"
                                        btnSize="size_md"
                                        btnClick={() => navigate(`/${activeTabObj.slug}`)}
                                        className="btn_mobile_full"
                                    />
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </motion.div>

                {/* Bestseller Selector Cards Strip (Shows From Price, MOQ & Colours) */}
                <div className="thumb_cards_grid">
                    {visibleProducts.map((item, idx) => (
                        <motion.button
                            key={item.id}
                            type="button"
                            className={`thumb_card_btn ${idx === safeIndex ? "active" : ""}`}
                            onClick={() => {
                                setDirection(idx >= safeIndex ? 1 : -1);
                                setActiveIndex(idx);
                                setSelectedColorIdx(0);
                            }}
                            initial={{ opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: false, amount: "some" }}
                            transition={{ duration: 0.45, delay: idx * 0.05, ease: EASE }}
                        >
                            <div className="thumb_img">
                                <img src={item.image} alt={item.name} loading="lazy" />
                            </div>
                            <div className="thumb_text">
                                <span className="num">
                                    From ${item.fromPrice.toFixed(2)} ex. GST
                                </span>
                                <strong>{item.name}</strong>
                                <small>
                                    {item.moqText} &bull; {item.colourCountLabel}
                                </small>
                            </div>
                        </motion.button>
                    ))}
                </div>
            </div>
        </section>
    );
};