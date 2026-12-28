// src\components\pages\UserPanel\HomePage\sections\OffersSlider\index.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { toast } from "react-toastify";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import {
    FaPercent,
    FaTag,
    FaCopy,
    FaCheck,
    FaArrowRight,
    FaCalendarAlt,
    FaChevronLeft,
    FaChevronRight
} from "react-icons/fa";
import "./offersSlider.scss";

const EASE = [0.16, 1, 0.3, 1];

const CATEGORY_ROUTE_MAP = {
    "All Categories": "/all-products",
    Bags: "/bags",
    Clothing: "/clothing",
    Drinkware: "/drinkware",
    Headwear: "/headwear",
    "Exhibitions & Events": "/exhibitions-events"
};

// Matches Admin OffersManagement schema (replace with GET /offers API call)
const INITIAL_STORE_OFFERS = [
    {
        id: "OFF-101",
        title: "Wholesale Welcome 10%",
        code: "STAR10",
        discountType: "percentage",
        discountValue: 10,
        minOrderValue: 500,
        maxDiscount: 250,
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
        category: "Bags",
        startDate: "01/01/2027",
        endDate: "28/02/2027",
        status: "Scheduled",
        description: "15% seasonal discount on custom branded backpacks and conference totes."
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
        startDate: "01/12/2026",
        endDate: "31/01/2027",
        status: "Active",
        description: "12% off laser-engraved insulated bottles and reusable coffee cups."
    }
];

const formatDiscountLabel = (offer) =>
    offer.discountType === "percentage"
        ? `${offer.discountValue}% OFF`
        : `$${Number(offer.discountValue || 0).toFixed(0)} OFF`;

export default function OffersSlider() {
    const [offers, setOffers] = useState([]);
    const [copiedId, setCopiedId] = useState(null);

    useEffect(() => {
        /**
         * REPLACE WITH YOUR PUBLIC GET API CALL:
         * const { data } = await apiNoToken.get("/offers");
         * setOffers((data.payload || []).filter((o) => o.status !== "Inactive"));
         */
        setOffers(INITIAL_STORE_OFFERS.filter((o) => o.status !== "Inactive"));
    }, []);

    const handleCopyCode = async (offer) => {
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(offer.code);
            } else {
                const input = document.createElement("input");
                input.value = offer.code;
                document.body.appendChild(input);
                input.select();
                document.execCommand("copy");
                document.body.removeChild(input);
            }
            setCopiedId(offer.id);
            toast.success(`Code "${offer.code}" copied! Apply it in your cart.`);
            setTimeout(() => setCopiedId((prev) => (prev === offer.id ? null : prev)), 2200);
        } catch {
            toast.error("Unable to copy code.");
        }
    };

    if (offers.length === 0) return null;

    return (
        <section className="home_offers_slider_section">
            <div className="sp_container">
                <motion.div
                    className="offers_slider_head"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: "some" }}
                    transition={{ duration: 0.5, ease: EASE }}
                >
                    <div className="head_copy">
                        <span className="minimal_label">
                            <FaPercent /> Wholesale Offers &amp; Promo Codes
                        </span>
                        <h2>Save More on Bulk Branded Orders</h2>
                    </div>

                    <div className="slider_nav_controls">
                        <button
                            type="button"
                            className="offers_prev_btn"
                            aria-label="Previous offer"
                        >
                            <FaChevronLeft />
                        </button>
                        <button
                            type="button"
                            className="offers_next_btn"
                            aria-label="Next offer"
                        >
                            <FaChevronRight />
                        </button>
                    </div>
                </motion.div>

                <Swiper
                    modules={[Navigation, Pagination, Autoplay]}
                    navigation={{
                        prevEl: ".offers_prev_btn",
                        nextEl: ".offers_next_btn"
                    }}
                    pagination={{ clickable: true }}
                    autoplay={{ delay: 4500, disableOnInteraction: false, pauseOnMouseEnter: true }}
                    spaceBetween={20}
                    slidesPerView={1}
                    breakpoints={{
                        640: { slidesPerView: 1.35, spaceBetween: 16 },
                        768: { slidesPerView: 2, spaceBetween: 18 },
                        1140: { slidesPerView: 3, spaceBetween: 22 }
                    }}
                    className="sp_offers_swiper"
                >
                    {offers.map((offer) => {
                        const isScheduled = offer.status === "Scheduled";
                        const isCopied = copiedId === offer.id;
                        const targetRoute = CATEGORY_ROUTE_MAP[offer.category] || "/all-products";

                        return (
                            <SwiperSlide key={offer.id}>
                                <article
                                    className={`offer_slide_card ${isScheduled ? "is_upcoming" : ""
                                        }`}
                                >
                                    <div className="slide_top_strip">
                                        <span className="discount_tag">
                                            <FaTag /> {formatDiscountLabel(offer)}
                                        </span>
                                        <span
                                            className={`status_chip ${isScheduled ? "upcoming" : "live"
                                                }`}
                                        >
                                            {isScheduled ? "Upcoming" : "Live Deal"}
                                        </span>
                                    </div>

                                    <div className="slide_body">
                                        <span className="cat_badge">{offer.category}</span>
                                        <h3>{offer.title}</h3>
                                        <p>{offer.description}</p>

                                        <div className="slide_meta_pills">
                                            <span>
                                                Min.{" "}
                                                <strong>
                                                    {offer.minOrderValue > 0
                                                        ? `$${offer.minOrderValue}`
                                                        : "No Min."}
                                                </strong>
                                            </span>
                                            <span>
                                                <FaCalendarAlt />{" "}
                                                {isScheduled
                                                    ? `Starts ${offer.startDate}`
                                                    : `Ends ${offer.endDate}`}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="slide_divider" aria-hidden="true" />

                                    <div className="slide_footer">
                                        <div className="code_pill_row">
                                            <code>{offer.code}</code>
                                            <button
                                                type="button"
                                                className={`copy_btn ${isCopied ? "copied" : ""}`}
                                                disabled={isScheduled}
                                                onClick={() => handleCopyCode(offer)}
                                            >
                                                {isCopied ? <FaCheck /> : <FaCopy />}
                                                <span>
                                                    {isScheduled
                                                        ? "Soon"
                                                        : isCopied
                                                            ? "Copied"
                                                            : "Copy"}
                                                </span>
                                            </button>
                                        </div>

                                        <Link to={targetRoute} className="shop_cat_link">
                                            <span>
                                                Shop{" "}
                                                {offer.category === "All Categories"
                                                    ? "All"
                                                    : offer.category}
                                            </span>
                                            <FaArrowRight />
                                        </Link>
                                    </div>
                                </article>
                            </SwiperSlide>
                        );
                    })}
                </Swiper>
            </div>
        </section>
    );
};