// src\components\pages\UserPanel\InfoPages\EnvironmentalPolicyPage.jsx
import React from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
    FaChevronRight,
    FaLeaf,
    FaRecycle,
    FaBoxOpen,
    FaWater,
    FaBolt,
    FaCheckCircle
} from "react-icons/fa";
import "./infoPages.scss";

const EASE = [0.16, 1, 0.3, 1];

const ENV_STANDARDS = [
    {
        icon: <FaRecycle />,
        title: "Waste Management",
        body: "Waste is minimised and items recycled wherever practicable. Effective controls of waste in respect of ground, air, and water pollution must be adopted. In the case of hazardous materials, emergency response plans must be put in place."
    },
    {
        icon: <FaBoxOpen />,
        title: "Packaging and Paper",
        body: "Undue and unnecessary use of materials shall be avoided, and recycled materials should be used wherever appropriate."
    },
    {
        icon: <FaWater />,
        title: "Conservation",
        body: "Processes and activities shall be monitored and modified as necessary to ensure conservation of scarce resources, including water, flora and fauna and productive land in certain situations."
    },
    {
        icon: <FaBolt />,
        title: "Energy Use",
        body: "All production and delivery processes, including the use of heating, ventilation, lighting, IT systems and transportation, must be based on maximising efficient energy use and minimising harmful emissions."
    },
    {
        icon: <FaCheckCircle />,
        title: "Product Selection",
        fullSpan: true,
        body: "Proactively works with us and provides assistance in selecting products which are environmentally beneficial."
    }
];

export default function EnvironmentalPolicyPage() {
    return (
        <div className="info_page_wrapper">
            <section className="info_hero_band">
                <div className="sp_container">
                    <nav className="info_breadcrumb" aria-label="Breadcrumb">
                        <Link to="/">Home</Link>
                        <FaChevronRight />
                        <span className="current">Environmental Policy</span>
                    </nav>
                    <motion.div
                        className="info_hero_copy"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, ease: EASE }}
                    >
                        <span className="info_kicker">
                            <FaLeaf /> Sustainability
                        </span>
                        <h1>Environmental Policy</h1>
                        <p>
                            Our preferred suppliers shall, as a minimum, comply with all applicable laws and
                            regulations relating to the environmental impact of their business.
                        </p>
                    </motion.div>
                </div>
            </section>

            <section className="info_body_section">
                <div className="sp_container info_stack">
                    <motion.div
                        className="info_card"
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: false, amount: "some" }}
                        transition={{ duration: 0.45, ease: EASE }}
                    >
                        <ul className="policy_clause_list">
                            <li>
                                <span className="clause_dot" />
                                They shall maintain procedures for notifying local authorities in the event of
                                an accident or incident which may adversely affect the environment as a result
                                of their operation.
                            </li>
                            <li>
                                <span className="clause_dot" />
                                Supplier compliance with environmental law shall include any international or
                                applicable local laws affecting the source of materials and processes used to
                                manufacture products.
                            </li>
                            <li>
                                <span className="clause_dot" />
                                Detailed performance standards are a matter for suppliers, but should address
                                at least the following:
                            </li>
                        </ul>
                    </motion.div>

                    <div className="policy_cards_grid">
                        {ENV_STANDARDS.map((item, idx) => (
                            <motion.article
                                key={item.title}
                                className={`policy_mini_card ${item.fullSpan ? "full_span" : ""}`}
                                initial={{ opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: false, amount: "some" }}
                                transition={{ duration: 0.4, delay: (idx % 2) * 0.06, ease: EASE }}
                            >
                                <span className="mini_icon">{item.icon}</span>
                                <h3>{item.title}</h3>
                                <p>{item.body}</p>
                            </motion.article>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
};