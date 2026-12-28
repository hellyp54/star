// src\components\pages\UserPanel\HomePage\sections\WholesaleBanner\index.jsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "react-toastify";
import { FaPhoneAlt, FaEnvelope, FaCopy, FaCheckCircle, FaTags } from "react-icons/fa";
import CustomButton from "../../../../../CustomCompos/CustomButton";
import "./wholesaleBanner.scss";

const EASE = [0.16, 1, 0.3, 1];

const WHOLESALE_MODES = [
    {
        id: "plain",
        label: "Plain Stock",
        saving: "Save up to 45% Bulk",
        leadTime: "Dispatches in 24–48 hrs",
        note: "Blank wholesale apparel, bags, headwear, and event essentials ready for rapid dispatch.",
        mainImage:
            "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=800&q=85",
        mainLabel: "Blank Wholesale Stock",
        secondaryImage:
            "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=600&q=85",
        secondaryLabel: "Fast 24–48h Dispatch"
    },
    {
        id: "customised",
        label: "Customised Print",
        saving: "Free Digital Mockup",
        leadTime: "4–6 Business Days",
        note: "High-definition screen printing, DTG, and full-colour heat transfers tailored to your campaign.",
        mainImage:
            "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=85",
        mainLabel: "Custom Screen Print",
        secondaryImage:
            "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=600&q=85",
        secondaryLabel: "Full-Colour Transfers"
    },
    {
        id: "branded",
        label: "Corporate Branded",
        saving: "Dedicated Account Pricing",
        leadTime: "5–7 Business Days",
        note: "Precision embroidery, laser engraving, and custom corporate packaging built to impress clients.",
        mainImage:
            "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=85",
        mainLabel: "Corporate Branded Merch",
        secondaryImage:
            "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=600&q=85",
        secondaryLabel: "Laser & Embroidery"
    }
];

export default function WholesaleBanner() {
    const [activeMode, setActiveMode] = useState(WHOLESALE_MODES[1]);

    const handleCopyEmail = () => {
        navigator.clipboard?.writeText("sales@starpromotions.com.au");
        toast.success("Email copied: sales@starpromotions.com.au");
    };

    return (
        <section id="wholesale-banner" className="wholesale_studio_section">
            <div className="sp_container">
                <motion.div
                    className="wholesale_studio_shell"
                    initial={{ opacity: 0, y: 32 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.18 }}
                    transition={{ duration: 0.7, ease: EASE }}
                >
                    {/* Left: Tab-Synced Layered Visual Collage */}
                    <div className="studio_visual_col">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={`main-${activeMode.id}`}
                                className="floating_card main_card"
                                initial={{ opacity: 0, y: 18, scale: 0.95, rotate: -4 }}
                                animate={{ opacity: 1, y: 0, scale: 1, rotate: -2 }}
                                exit={{ opacity: 0, y: -14, scale: 0.95, rotate: -1 }}
                                transition={{ duration: 0.4, ease: EASE }}
                                whileHover={{ rotate: 0, y: -6 }}
                            >
                                <img
                                    src={activeMode.mainImage}
                                    alt={activeMode.mainLabel}
                                    loading="lazy"
                                />
                                <span className="card_label">{activeMode.mainLabel}</span>
                            </motion.div>
                        </AnimatePresence>

                        <AnimatePresence mode="wait">
                            <motion.div
                                key={`sec-${activeMode.id}`}
                                className="floating_card secondary_card"
                                initial={{ opacity: 0, y: 24, scale: 0.95, rotate: 5 }}
                                animate={{ opacity: 1, y: 0, scale: 1, rotate: 3 }}
                                exit={{ opacity: 0, y: -12, scale: 0.95, rotate: 1 }}
                                transition={{ duration: 0.42, delay: 0.06, ease: EASE }}
                                whileHover={{ rotate: 0, y: -6 }}
                            >
                                <img
                                    src={activeMode.secondaryImage}
                                    alt={activeMode.secondaryLabel}
                                    loading="lazy"
                                />
                                <span className="card_label">{activeMode.secondaryLabel}</span>
                            </motion.div>
                        </AnimatePresence>

                        <motion.div
                            key={`pill-${activeMode.id}`}
                            className="floating_saving_pill"
                            initial={{ opacity: 0, scale: 0.88 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.35, ease: EASE }}
                        >
                            <FaTags />
                            <span>{activeMode.saving}</span>
                        </motion.div>
                    </div>

                    {/* Right: Interactive Tier Switcher & Direct Contact */}
                    <div className="studio_content_col">
                        <span className="minimal_label">Direct Wholesale Pricing</span>
                        <h2>
                            Buy Plain, Customised or Branded Promotional Products at Wholesale Prices
                        </h2>

                        {/* Interactive Mode Tabs */}
                        <div className="mode_switcher">
                            {WHOLESALE_MODES.map((mode) => (
                                <button
                                    key={mode.id}
                                    type="button"
                                    className={`mode_tab ${activeMode.id === mode.id ? "active" : ""}`}
                                    onClick={() => setActiveMode(mode)}
                                >
                                    {mode.label}
                                </button>
                            ))}
                        </div>

                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeMode.id}
                                className="mode_detail_box"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.28, ease: EASE }}
                            >
                                <p>{activeMode.note}</p>
                                <div className="mode_meta">
                                    <span>
                                        <FaCheckCircle /> {activeMode.leadTime}
                                    </span>
                                    <span>
                                        <FaCheckCircle /> {activeMode.saving}
                                    </span>
                                </div>
                            </motion.div>
                        </AnimatePresence>

                        <p className="direct_contact_line">
                            For more information, please contact us at <strong>1300 853 435</strong> or{" "}
                            <strong>sales@starpromotions.com.au</strong>.
                        </p>

                        <div className="studio_cta_row">
                            <CustomButton
                                btnTitle="Call 1300 853 435"
                                btnStyle="btn_navy_filled"
                                btnSize="size_md"
                                icon={<FaPhoneAlt />}
                                btnClick={() => (window.location.href = "tel:1300853435")}
                                className="btn_mobile_full"
                            />
                            <CustomButton
                                btnTitle="Email Sales Team"
                                btnStyle="btn_gold_filled"
                                btnSize="size_md"
                                icon={<FaEnvelope />}
                                btnClick={() =>
                                    (window.location.href = "mailto:sales@starpromotions.com.au")
                                }
                                className="btn_mobile_full"
                            />
                            <button
                                type="button"
                                className="copy_email_btn"
                                onClick={handleCopyEmail}
                                title="Copy sales email"
                                aria-label="Copy sales email address"
                            >
                                <FaCopy />
                            </button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};