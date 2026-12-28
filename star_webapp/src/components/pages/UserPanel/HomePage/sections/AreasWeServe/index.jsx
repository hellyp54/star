// src\components\pages\UserPanel\HomePage\sections\AreasWeServe\index.jsx
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { FaMapMarkerAlt, FaDraftingCompass, FaTruck, FaArrowRight } from "react-icons/fa";
import "./areasWeServe.scss";

const EASE = [0.16, 1, 0.3, 1];

const AU_HUBS = [
    { id: "brisbane", name: "Brisbane", state: "QLD", eta: "Same / Next Day", x: 678, y: 336, hub: true },
    { id: "gold-coast", name: "Gold Coast", state: "QLD", eta: "1–2 Business Days", x: 688, y: 358 },
    { id: "sydney", name: "Sydney", state: "NSW", eta: "1–2 Business Days", x: 648, y: 450, hub: true },
    { id: "melbourne", name: "Melbourne", state: "VIC", eta: "1–2 Business Days", x: 568, y: 534, hub: true },
    { id: "adelaide", name: "Adelaide", state: "SA", eta: "2–3 Business Days", x: 468, y: 492 },
    { id: "perth", name: "Perth Regions", state: "WA", eta: "3–4 Business Days", x: 128, y: 422, hub: true },
    { id: "queensland", name: "Queensland", state: "QLD", eta: "1–2 Business Days", x: 572, y: 262 },
    { id: "geelong", name: "Geelong", state: "VIC", eta: "1–2 Business Days", x: 546, y: 544 },
    { id: "townsville", name: "Townsville", state: "QLD", eta: "2–3 Business Days", x: 584, y: 178 },
    { id: "canberra", name: "Canberra", state: "ACT", eta: "1–2 Business Days", x: 616, y: 486 },
    { id: "wollongong", name: "Wollongong", state: "NSW", eta: "1–2 Business Days", x: 640, y: 472 },
    { id: "newcastle", name: "Newcastle", state: "NSW", eta: "1–2 Business Days", x: 658, y: 430 },
    { id: "cairns", name: "Cairns", state: "QLD", eta: "2–3 Business Days", x: 562, y: 128 }
];

// Origin hub set to Brisbane (QLD)
const ORIGIN = { x: 678, y: 336 };

function getArcPath(target) {
    const midX = (ORIGIN.x + target.x) / 2;
    const midY = Math.min(ORIGIN.y, target.y) - 65;
    return `M ${ORIGIN.x} ${ORIGIN.y} Q ${midX} ${midY} ${target.x} ${target.y}`;
}

export default function AreasWeServe() {
    const [activeIdx, setActiveIdx] = useState(0);
    const [paused, setPaused] = useState(false);

    const activeHub = AU_HUBS[activeIdx];

    useEffect(() => {
        if (paused) return;
        const timer = setInterval(() => {
            setActiveIdx((prev) => (prev + 1) % AU_HUBS.length);
        }, 3200);
        return () => clearInterval(timer);
    }, [paused]);

    return (
        <section
            className="areas_map_section"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
            <div className="sp_container">
                <motion.div
                    className="areas_header_row"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.25 }}
                    transition={{ duration: 0.6, ease: EASE }}
                >
                    <div>
                        <span className="minimal_label">What Areas Do We Serve?</span>
                        <h2>Live Australia-Wide Delivery Network</h2>
                    </div>
                    <p>
                        We sell our promotional products throughout Australia and offer quick delivery of
                        orders within the least time possible. Select any city on the map to preview
                        estimated dispatch times from our Brisbane hub.
                    </p>
                </motion.div>

                <div className="map_bento_grid">
                    {/* Left: Tightly Cropped Large Interactive Australia Map */}
                    <motion.div
                        className="australia_map_card"
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: false, amount: 0.15 }}
                        transition={{ duration: 0.65, ease: EASE }}
                    >
                        <div className="map_live_status">
                            <span className="live_dot" />
                            <span>Live Dispatch from Brisbane &bull; 13 Major Hubs &amp; Regional AU</span>
                        </div>

                        <div className="svg_map_wrapper">
                            <svg
                                viewBox="72 28 638 626"
                                className="australia_svg"
                                role="img"
                                aria-label="Interactive map of Australia showing Star Promotional Products delivery regions"
                            >
                                <defs>
                                    <linearGradient id="auLandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                        <stop offset="0%" stopColor="#FFFFFF" />
                                        <stop offset="100%" stopColor="#E6EEF7" />
                                    </linearGradient>
                                    <linearGradient id="routeArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                        <stop offset="0%" stopColor="#0B1F3A" />
                                        <stop offset="50%" stopColor="#1B5E3F" />
                                        <stop offset="100%" stopColor="#F5B800" />
                                    </linearGradient>
                                </defs>

                                {/* Australia Mainland Silhouette */}
                                <path
                                    className="au_land_shape"
                                    d="M 196 190 L 245 148 L 288 122 L 328 78 L 368 74 L 418 82 L 434 128 L 456 156 L 498 152 L 522 86 L 538 42 L 552 88 L 566 132 L 588 182 L 626 238 L 664 294 L 686 340 L 692 364 L 684 402 L 662 436 L 650 456 L 638 486 L 622 518 L 588 538 L 562 542 L 534 548 L 502 536 L 474 498 L 444 494 L 418 474 L 362 444 L 302 444 L 242 464 L 182 482 L 130 474 L 116 440 L 124 412 L 104 352 L 88 298 L 102 252 L 154 222 Z"
                                />

                                {/* Tasmania */}
                                <path
                                    className="au_land_shape"
                                    d="M 550 584 L 598 584 L 604 618 L 584 644 L 558 634 L 546 604 Z"
                                />

                                {/* Subtle State Borders */}
                                <g className="state_borders">
                                    <line x1="312" y1="108" x2="312" y2="444" />
                                    <line x1="312" y1="318" x2="482" y2="318" />
                                    <line x1="454" y1="154" x2="454" y2="318" />
                                    <line x1="482" y1="318" x2="482" y2="526" />
                                    <line x1="482" y1="358" x2="690" y2="358" />
                                    <path d="M 482 474 Q 556 492 622 518" fill="none" />
                                </g>

                                {/* Faint State Abbreviations */}
                                <g className="state_labels">
                                    <text x="200" y="320">WA</text>
                                    <text x="380" y="220">NT</text>
                                    <text x="392" y="408">SA</text>
                                    <text x="546" y="242">QLD</text>
                                    <text x="556" y="428">NSW</text>
                                    <text x="536" y="516">VIC</text>
                                    <text x="574" y="618">TAS</text>
                                </g>

                                {/* Animated Live Route Arc from Brisbane */}
                                {activeHub.id !== "brisbane" && (
                                    <motion.path
                                        key={`arc-${activeHub.id}`}
                                        d={getArcPath(activeHub)}
                                        fill="none"
                                        stroke="url(#routeArcGrad)"
                                        strokeWidth="3.2"
                                        strokeLinecap="round"
                                        strokeDasharray="6 6"
                                        initial={{ pathLength: 0, opacity: 0 }}
                                        animate={{ pathLength: 1, opacity: 0.9 }}
                                        transition={{ duration: 0.75, ease: EASE }}
                                    />
                                )}

                                {/* Interactive City Pins */}
                                {AU_HUBS.map((city, idx) => {
                                    const isActive = idx === activeIdx;
                                    return (
                                        <g
                                            key={city.id}
                                            className={`map_pin_group ${isActive ? "active" : ""}`}
                                            onClick={() => setActiveIdx(idx)}
                                            onMouseEnter={() => setActiveIdx(idx)}
                                            style={{ cursor: "pointer" }}
                                        >
                                            {isActive && (
                                                <>
                                                    <circle
                                                        cx={city.x}
                                                        cy={city.y}
                                                        r="20"
                                                        className="radar_ring outer"
                                                    />
                                                    <circle
                                                        cx={city.x}
                                                        cy={city.y}
                                                        r="12"
                                                        className="radar_ring inner"
                                                    />
                                                </>
                                            )}
                                            <circle
                                                cx={city.x}
                                                cy={city.y}
                                                r={isActive ? 8 : city.hub ? 6 : 4.8}
                                                className="pin_core"
                                            />
                                            {(isActive || city.hub) && (
                                                <text
                                                    x={city.x + (city.x > 610 ? -12 : 12)}
                                                    y={city.y + 4}
                                                    textAnchor={city.x > 610 ? "end" : "start"}
                                                    className={`pin_label ${isActive ? "active" : ""}`}
                                                >
                                                    {city.name}
                                                </text>
                                            )}
                                        </g>
                                    );
                                })}
                            </svg>
                        </div>

                        {/* Floating Real-Time Selected Location Readout */}
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeHub.id}
                                className="active_hub_readout"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.28 }}
                            >
                                <div className="hub_left">
                                    <span className="hub_pin_box">
                                        <FaMapMarkerAlt />
                                    </span>
                                    <div>
                                        <strong>
                                            {activeHub.name}, {activeHub.state}
                                        </strong>
                                        <span>
                                            {activeHub.id === "brisbane"
                                                ? "Primary Dispatch Hub • QLD"
                                                : "Active Promotional Delivery Zone"}
                                        </span>
                                    </div>
                                </div>
                                <div className="hub_eta">
                                    <FaTruck />
                                    <span>Est. {activeHub.eta}</span>
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    </motion.div>

                    {/* Right: Structured City Selector + Custom Manufacturing Card */}
                    <div className="areas_side_col">
                        <motion.div
                            className="city_directory_card"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: false, amount: 0.2 }}
                            transition={{ duration: 0.55, ease: EASE }}
                        >
                            <div className="dir_header">
                                <span className="dir_label">Select a Region</span>
                                <span className="dir_count">{AU_HUBS.length} Delivery Hubs</span>
                            </div>
                            <div className="city_chips_wrap">
                                {AU_HUBS.map((city, idx) => (
                                    <button
                                        key={city.id}
                                        type="button"
                                        className={`city_chip_btn ${idx === activeIdx ? "active" : ""}`}
                                        onClick={() => setActiveIdx(idx)}
                                        onMouseEnter={() => setActiveIdx(idx)}
                                    >
                                        <span className="chip_left">
                                            <FaMapMarkerAlt />
                                            <span className="city_name">{city.name}</span>
                                        </span>
                                        <small className="state_tag">{city.state}</small>
                                    </button>
                                ))}
                            </div>
                        </motion.div>

                        <motion.div
                            className="custom_manufacture_card"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: false, amount: 0.2 }}
                            transition={{ duration: 0.55, delay: 0.1, ease: EASE }}
                        >
                            <span className="mfg_icon">
                                <FaDraftingCompass />
                            </span>
                            <h3>Custom Imitation &amp; Manufacturing</h3>
                            <p>
                                Browse our extensive inventory of promotional products, or send us an image of
                                your personalised promotional product so we may imitate and manufacture it for
                                you.
                            </p>
                            <a href="mailto:sales@starpromotions.com.au" className="mfg_link">
                                <span>Send Your Product Image</span>
                                <FaArrowRight />
                            </a>
                        </motion.div>
                    </div>
                </div>
            </div>
        </section>
    );
}