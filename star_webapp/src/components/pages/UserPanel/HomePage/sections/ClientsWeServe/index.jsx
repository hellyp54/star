// src\components\pages\UserPanel\HomePage\sections\ClientsWeServe\index.jsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
    FaLandmark,
    FaHome,
    FaTractor,
    FaHardHat,
    FaPlane,
    FaTruck,
    FaCar,
    FaChartLine,
    FaShip,
    FaSuitcaseRolling,
    FaBalanceScale,
    FaBullhorn,
    FaGraduationCap,
    FaHandHoldingHeart,
    FaArrowRight
} from "react-icons/fa";
import "./clientsWeServe.scss";

const EASE = [0.16, 1, 0.3, 1];

const SECTORS = [
    {
        name: "State & Federal Government",
        icon: <FaLandmark />,
        items: ["Conference Folders", "Custom Lanyards", "Recycled Notebooks", "Branded Pens"]
    },
    {
        name: "Real Estate",
        icon: <FaHome />,
        items: ["Golf Umbrellas", "Metal Keyrings", "Settlement Gift Sets", "Tote Bags"]
    },
    {
        name: "Agriculture",
        icon: <FaTractor />,
        items: ["Insulated Drink Bottles", "Broad-Brim Hats", "Workwear Polos", "Cooler Bags"]
    },
    {
        name: "Construction",
        icon: <FaHardHat />,
        items: ["Hi-Vis Workwear", "Heavy-Duty Backpacks", "Stubby Holders", "Caps"]
    },
    {
        name: "Aviation",
        icon: <FaPlane />,
        items: ["Aeronaut Backpack 25", "Luggage Tags", "Travel Adapters", "Executive Polos"]
    },
    {
        name: "Trucking",
        icon: <FaTruck />,
        items: ["Travel Mugs", "Hi-Vis Fleeces", "Trucker Caps", "Cooler Bags"]
    },
    {
        name: "Automotive",
        icon: <FaCar />,
        items: ["Keyrings", "Sunshades", "Microfibre Cloths", "Branded Jackets"]
    },
    {
        name: "Financial",
        icon: <FaChartLine />,
        items: ["Bobby Hero Backpack", "Executive Metal Pens", "Vacuum Tumblers", "Gift Boxes"]
    },
    {
        name: "Shipping",
        icon: <FaShip />,
        items: ["Duffle Bags", "Weatherproof Jackets", "Lanyards", "Insulated Flasks"]
    },
    {
        name: "Travel",
        icon: <FaSuitcaseRolling />,
        items: ["Passport Wallets", "Packing Cubes", "Backpacks", "Powerbanks"]
    },
    {
        name: "Legal",
        icon: <FaBalanceScale />,
        items: ["Leather Compendiums", "Engraved Pens", "Ceramic Mugs", "Satchels"]
    },
    {
        name: "Political & Campaign",
        icon: <FaBullhorn />,
        items: ["Printed T-Shirts", "Eco Calico Totes", "Badges & Wristbands", "Banners"]
    },
    {
        name: "Education & School",
        icon: <FaGraduationCap />,
        items: ["Bell Backpack", "Sports Bottles", "Bucket Hats", "Event Hoodies"]
    },
    {
        name: "Fund Raising",
        icon: <FaHandHoldingHeart />,
        items: ["Custom Wristbands", "Tote Bags", "Novelty Stress Balls", "Printed Tees"]
    }
];

const TOP_TRACK = SECTORS.slice(0, 7);
const BOTTOM_TRACK = SECTORS.slice(7, 14);

export default function ClientsWeServe() {
    const [selectedSector, setSelectedSector] = useState(SECTORS[0]);

    return (
        <section className="clients_kinetic_section">
            <div className="sp_container">
                <motion.div
                    className="clients_header_grid"
                    initial={{ opacity: 0, y: 26 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.25 }}
                    transition={{ duration: 0.6, ease: EASE }}
                >
                    <div>
                        <span className="minimal_label">The Clients We Serve</span>
                        <h2>Promotional merchandise built for every industry.</h2>
                    </div>
                    <p>
                        Our Promotional Merchandise is meant for every business and industry on this planet.
                        Whether you are a big corporation or a small brick-and-mortar store, we have products
                        to make your promotions a successful campaign.
                    </p>
                </motion.div>
            </div>

            {/* Dual Opposing Infinite Marquee Tracks (Click any chip to inspect recommendations) */}
            <motion.div
                className="marquee_stage"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ duration: 0.6 }}
            >
                <div className="marquee_row track_left">
                    {[...TOP_TRACK, ...TOP_TRACK].map((sec, i) => (
                        <button
                            key={`top-${sec.name}-${i}`}
                            type="button"
                            className={`sector_marquee_pill ${selectedSector.name === sec.name ? "active" : ""}`}
                            onClick={() => setSelectedSector(sec)}
                        >
                            <span className="pill_ico">{sec.icon}</span>
                            <span>{sec.name}</span>
                        </button>
                    ))}
                </div>

                <div className="marquee_row track_right">
                    {[...BOTTOM_TRACK, ...BOTTOM_TRACK].map((sec, i) => (
                        <button
                            key={`bot-${sec.name}-${i}`}
                            type="button"
                            className={`sector_marquee_pill ${selectedSector.name === sec.name ? "active" : ""}`}
                            onClick={() => setSelectedSector(sec)}
                        >
                            <span className="pill_ico">{sec.icon}</span>
                            <span>{sec.name}</span>
                        </button>
                    ))}
                </div>
            </motion.div>

            {/* Interactive Industry Recommendation Spotlight */}
            <div className="sp_container">
                <motion.div
                    className="sector_spotlight_card"
                    initial={{ opacity: 0, y: 26 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.2 }}
                    transition={{ duration: 0.6, ease: EASE }}
                >
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={selectedSector.name}
                            className="spotlight_flex"
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.3, ease: EASE }}
                        >
                            <div className="spotlight_left">
                                <span className="sector_avatar">{selectedSector.icon}</span>
                                <div>
                                    <span className="hint_text">Popular Picks for</span>
                                    <h3>{selectedSector.name}</h3>
                                </div>
                            </div>

                            <div className="recommended_chips">
                                {selectedSector.items.map((prod) => (
                                    <span key={prod} className="rec_chip">
                                        {prod}
                                    </span>
                                ))}
                            </div>

                            <a
                                href={`mailto:sales@starpromotions.com.au?subject=${encodeURIComponent(
                                    `Industry Pack Inquiry: ${selectedSector.name}`
                                )}`}
                                className="sector_cta_link"
                            >
                                <span>Request Ideas</span>
                                <FaArrowRight />
                            </a>
                        </motion.div>
                    </AnimatePresence>
                </motion.div>
            </div>
        </section>
    );
}