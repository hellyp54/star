// src\components\pages\UserPanel\InfoPages\FairtradePage.jsx
import React from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { FaChevronRight, FaGlobeAmericas, FaBalanceScale, FaUsers } from "react-icons/fa";
import "./infoPages.scss";

const EASE = [0.16, 1, 0.3, 1];

export default function FairtradePage() {
    return (
        <div className="info_page_wrapper">
            <section className="info_hero_band">
                <div className="sp_container">
                    <nav className="info_breadcrumb" aria-label="Breadcrumb">
                        <Link to="/">Home</Link>
                        <FaChevronRight />
                        <span className="current">Fairtrade</span>
                    </nav>
                    <motion.div
                        className="info_hero_copy"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, ease: EASE }}
                    >
                        <span className="info_kicker">
                            <FaGlobeAmericas /> Fairtrade Program
                        </span>
                        <h1>Fairtrade</h1>
                        <p>
                            We&apos;re maintaining our industry leadership by taking part in the Fairtrade
                            Program.
                        </p>
                    </motion.div>
                </div>
            </section>

            <section className="info_body_section">
                <div className="sp_container info_dual_grid">
                    <motion.article
                        className="info_card"
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: false, amount: "some" }}
                        transition={{ duration: 0.45, ease: EASE }}
                    >
                        <div className="card_section_head">
                            <div className="head_left">
                                <span className="head_icon">
                                    <FaUsers />
                                </span>
                                <div>
                                    <h2>Our Commitment to People</h2>
                                    <small>Aligned with our company values &amp; sourcing policies</small>
                                </div>
                            </div>
                        </div>

                        <ul className="policy_clause_list">
                            <li>
                                <span className="clause_dot" />
                                We firmly believe in protecting and preserving all the world&apos;s resources.
                                Remembering that resources go beyond soil and water - People are the most
                                valuable resource.
                            </li>
                            <li>
                                <span className="clause_dot" />
                                The Fairtrade focus on providing better standards for people is in line with
                                our company values and the policies we operate within.
                            </li>
                        </ul>
                    </motion.article>

                    <motion.article
                        className="info_card"
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: false, amount: "some" }}
                        transition={{ duration: 0.45, delay: 0.08, ease: EASE }}
                    >
                        <div className="card_section_head">
                            <div className="head_left">
                                <span className="head_icon">
                                    <FaBalanceScale />
                                </span>
                                <div>
                                    <h2>About Fairtrade</h2>
                                    <small>Sustainable prices &amp; fair terms of trade</small>
                                </div>
                            </div>
                        </div>

                        <ul className="policy_clause_list">
                            <li>
                                <span className="clause_dot" />
                                Fairtrade is about better prices, decent working conditions, local
                                sustainability and fair terms of trade for farmers and workers in the
                                developing world.
                            </li>
                            <li>
                                <span className="clause_dot" />
                                By requiring companies to pay sustainable prices, Fairtrade addresses the
                                injustices of conventional trade, which traditionally discriminates against
                                the poorest, weakest producers.
                            </li>
                            <li>
                                <span className="clause_dot" />
                                It enables them to improve their position and have more control over their
                                lives.
                            </li>
                        </ul>
                    </motion.article>
                </div>
            </section>
        </div>
    );
};