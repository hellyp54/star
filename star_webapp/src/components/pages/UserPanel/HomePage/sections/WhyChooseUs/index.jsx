// src\components\pages\UserPanel\HomePage\sections\WhyChooseUs\index.jsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { FaAward, FaShippingFast, FaTags, FaHeadset, FaCheckCircle } from "react-icons/fa";
import "./whyChooseUs.scss";

const EASE = [0.16, 1, 0.3, 1];

const PILLARS = [
    {
        id: "quality",
        num: "01",
        icon: <FaAward />,
        metric: "100%",
        metricLabel: "Quality Checked",
        title: "100% Product Quality Guarantee.",
        desc: "Every promotional product is verified for print sharpness, stitching strength, and colour accuracy before leaving our warehouse.",
        bullet: "Free digital artwork proof approved by you prior to production."
    },
    {
        id: "delivery",
        num: "02",
        icon: <FaShippingFast />,
        metric: "AU-Wide",
        metricLabel: "Express Dispatch",
        title: "Quick and on-time delivery.",
        desc: "Deadlines matter for events and launches. We coordinate fast production and reliable tracked freight across every Australian state.",
        bullet: "Priority rush options available for tight conference dates."
    },
    {
        id: "price",
        num: "03",
        icon: <FaTags />,
        metric: "Direct",
        metricLabel: "Wholesale Value",
        title: "Low Price Guarantee.",
        desc: "Source direct at competitive wholesale prices with transparent bulk breaks and zero hidden setup fees.",
        bullet: "Price-beat assurance on identical Australian branded quotes."
    },
    {
        id: "support",
        num: "04",
        icon: <FaHeadset />,
        metric: "Friendly",
        metricLabel: "Support Center",
        title: "Friendly After Sales Support.",
        desc: "Speak directly with real promotional specialists who help with product selection, artwork setup, and effortless reorders.",
        bullet: "Dedicated support line on 1300 853 435 anytime you need us."
    }
];

export default function WhyChooseUs() {
    const [activeIdx, setActiveIdx] = useState(0);
    const activeItem = PILLARS[activeIdx];

    return (
        <section id="why-choose-us" className="why_bento_section">
            <div className="sp_container">
                <motion.div
                    className="why_intro_center"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.25 }}
                    transition={{ duration: 0.6, ease: EASE }}
                >
                    <span className="minimal_label">Why Choose Us</span>
                    <h2>Four promises built into every branded order.</h2>
                    <p>
                        We understand that you have many options available to you when it comes to branded
                        promotional products. But the question of why you should choose us is very easy to
                        answer for us. We’ll give you four good reasons to choose us for your next order.
                    </p>
                </motion.div>

                <div className="why_interactive_layout">
                    {/* Left: Interactive 4-Pillar Selector Cards */}
                    <div className="pillars_stack">
                        {PILLARS.map((item, idx) => {
                            const isActive = idx === activeIdx;
                            return (
                                <motion.button
                                    key={item.id}
                                    type="button"
                                    className={`pillar_row ${isActive ? "active" : ""}`}
                                    onMouseEnter={() => setActiveIdx(idx)}
                                    onClick={() => setActiveIdx(idx)}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: false, amount: 0.2 }}
                                    transition={{ duration: 0.45, delay: idx * 0.07, ease: EASE }}
                                >
                                    <span className="pillar_icon">{item.icon}</span>

                                    <div className="pillar_head_meta">
                                        <span className="pillar_num">{item.num}</span>
                                        <span className="pillar_stat_chip">{item.metric}</span>
                                    </div>

                                    <div className="pillar_body">
                                        <h3>{item.title}</h3>
                                        <p>{item.desc}</p>
                                    </div>
                                </motion.button>
                            );
                        })}
                    </div>

                    {/* Right: Live Animated Spotlight Proof Card */}
                    <motion.div
                        className="why_spotlight_panel"
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: false, amount: 0.2 }}
                        transition={{ duration: 0.6, ease: EASE }}
                    >
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeItem.id}
                                className="spotlight_inner"
                                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -12, scale: 0.98 }}
                                transition={{ duration: 0.35, ease: EASE }}
                            >
                                <div className="spotlight_badge_row">
                                    <span className="big_icon">{activeItem.icon}</span>
                                    <span className="step_pill">Guarantee {activeItem.num} / 04</span>
                                </div>

                                <div className="big_metric_display">
                                    <strong>{activeItem.metric}</strong>
                                    <span>{activeItem.metricLabel}</span>
                                </div>

                                <h3>{activeItem.title}</h3>
                                <p className="spotlight_desc">{activeItem.desc}</p>

                                <div className="proof_callout">
                                    <FaCheckCircle />
                                    <span>{activeItem.bullet}</span>
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}