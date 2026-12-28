// src\components\pages\UserPanel\HomePage\sections\HeroSection\index.jsx
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "motion/react";
import { FaArrowRight, FaChevronLeft, FaChevronRight, FaPhoneAlt } from "react-icons/fa";
import CustomButton from "../../../../../CustomCompos/CustomButton";
import "./heroSection.scss";

const EASE = [0.16, 1, 0.3, 1];

const HERO_BANNERS = [
    {
        id: "bags",
        kicker: "Star Promotional Products • Australia",
        titleTop: "PREMIUM",
        titleHighlight: "PROMOTIONAL BAGS",
        description:
            "Looking for high-quality, durable, and cost-effective promotional bags? Explore modern backpacks, totes, duffles, cooler bags, and satchels — fully customisable with your logo and slogan.",
        badge: "Large Branding Canvas",
        stat: "Aeronaut • Bobby Hero • Archer • Bell",
        image:
            "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=2000&q=85"
    },
    {
        id: "apparel",
        kicker: "Wholesale Plain & Branded Range",
        titleTop: "CUSTOMISED",
        titleHighlight: "CORPORATE APPAREL",
        description:
            "From heavyweight tees and breathable polos to embroidered jackets — crafted for events, workwear, and national campaigns with fast dispatch across Australia.",
        badge: "Screen Print & Embroidery",
        stat: "Wholesale Bulk Pricing Available",
        image:
            "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=2000&q=85"
    },
    {
        id: "merch",
        kicker: "Every Industry • Australia-Wide Delivery",
        titleTop: "BRANDED",
        titleHighlight: "EVENT MERCHANDISE",
        description:
            "Make your brand stay clearly visible for years with curated drinkware, headwear, exhibition kits, and custom-manufactured promotional products.",
        badge: "100% Quality Guarantee",
        stat: "Support • 1300 853 435",
        image:
            "https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=2000&q=85"
    }
];

export default function HeroSection() {
    const [activeSlide, setActiveSlide] = useState(0);
    const [paused, setPaused] = useState(false);
    const sectionRef = useRef(null);

    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ["start start", "end start"]
    });

    const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
    const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.1]);

    const current = HERO_BANNERS[activeSlide];

    const nextSlide = () => setActiveSlide((prev) => (prev + 1) % HERO_BANNERS.length);
    const prevSlide = () =>
        setActiveSlide((prev) => (prev - 1 + HERO_BANNERS.length) % HERO_BANNERS.length);

    useEffect(() => {
        if (paused) return;
        const timer = setInterval(nextSlide, 5500);
        return () => clearInterval(timer);
    }, [paused]);

    const scrollTo = (id) => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: "smooth" });
    };

    return (
        <section
            ref={sectionRef}
            className="full_hero_banner"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
            {/* Full-Size Background Image (Desktop Background / Mobile Top Banner) */}
            <motion.div className="hero_bg_layer" style={{ y: bgY, scale: bgScale }}>
                <AnimatePresence mode="wait">
                    <motion.img
                        key={current.id}
                        src={current.image}
                        alt={current.titleHighlight}
                        className="hero_full_img"
                        initial={{ opacity: 0, scale: 1.06 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.02 }}
                        transition={{ duration: 0.8, ease: EASE }}
                    />
                </AnimatePresence>
                <div className="hero_light_scrim" />

                {/* Mobile Top-Banner Spec Pill */}
                <div className="mobile_banner_badge">
                    <span>{current.badge}</span>
                </div>
            </motion.div>

            {/* Foreground Content (Desktop Overlay / Mobile Stacked Below Image) */}
            <div className="sp_container hero_inner">
                <motion.div
                    className="hero_glass_panel"
                    initial={{ opacity: 0, y: 28 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.2 }}
                    transition={{ duration: 0.65, ease: EASE }}
                >
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={current.id}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -12 }}
                            transition={{ duration: 0.4, ease: EASE }}
                        >
                            <span className="hero_kicker">
                                <span className="dot" />
                                {current.kicker}
                            </span>

                            <h1 className="hero_headline">
                                {current.titleTop}
                                <span className="highlight_line">{current.titleHighlight}</span>
                            </h1>

                            <p className="hero_copy">{current.description}</p>
                        </motion.div>
                    </AnimatePresence>

                    <motion.div
                        className="hero_cta_row"
                        initial={{ opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: false, amount: 0.2 }}
                        transition={{ duration: 0.5, delay: 0.12, ease: EASE }}
                    >
                        <CustomButton
                            btnTitle="Explore More"
                            btnStyle="btn_navy_filled"
                            btnSize="size_md"
                            icon={<FaArrowRight />}
                            iconPosition="right"
                            btnClick={() => scrollTo("featured-bags")}
                            className="btn_mobile_full"
                        />
                        <CustomButton
                            btnTitle="1300 853 435"
                            btnStyle="btn_gold_filled"
                            btnSize="size_md"
                            icon={<FaPhoneAlt />}
                            btnClick={() => (window.location.href = "tel:1300853435")}
                            className="btn_mobile_full"
                        />
                    </motion.div>

                    {/* Banner Controls & Progress */}
                    <div className="hero_controls_bar">
                        <div className="slide_indicators">
                            {HERO_BANNERS.map((item, idx) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    className={`indicator_bar ${idx === activeSlide ? "active" : ""}`}
                                    onClick={() => setActiveSlide(idx)}
                                    aria-label={`Show ${item.titleHighlight}`}
                                >
                                    <span className="bar_fill" />
                                </button>
                            ))}
                        </div>

                        <div className="banner_arrows">
                            <button type="button" onClick={prevSlide} aria-label="Previous banner">
                                <FaChevronLeft />
                            </button>
                            <button type="button" onClick={nextSlide} aria-label="Next banner">
                                <FaChevronRight />
                            </button>
                        </div>
                    </div>
                </motion.div>

                {/* Desktop Right Bottom Spec Pill */}
                <motion.div
                    className="hero_floating_tag"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.2 }}
                    transition={{ duration: 0.6, delay: 0.18, ease: EASE }}
                >
                    <span className="tag_pill">{current.badge}</span>
                    <strong>{current.stat}</strong>
                </motion.div>
            </div>
        </section>
    );
}