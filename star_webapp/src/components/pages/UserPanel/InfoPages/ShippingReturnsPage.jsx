// src\components\pages\UserPanel\InfoPages\ShippingReturnsPage.jsx
import React from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { FaChevronRight, FaUndoAlt, FaTruck } from "react-icons/fa";
import "./infoPages.scss";

const EASE = [0.16, 1, 0.3, 1];

const RETURNS_CLAUSES = [
    "The Customer shall inspect the Goods on collection/delivery and must, within seven (7) days of collection/delivery, notify the Supplier of any alleged shortage in quantity, damage or failure to comply with the description.",
    "Goods which have been decorated with customers logo shall not be refunded unless deemed faulty.",
    "The Customer shall afford the Supplier an opportunity to inspect the Goods within a reasonable time following collection/delivery if the Customer believes the Goods are defective in any way.",
    "For all claims, the Goods must be returned in the original condition and packaging and accompanied by the written acceptance of the Supplier.",
    "If the Customer shall fail to comply with the provisions set out in clauses above, the Goods shall be conclusively presumed to be in accordance with these terms and conditions and free from any damage.",
    "The Supplier reserves the right to repair, replace or refund faulty Goods.",
    "The supplier reserves the right to reject decorated products if deemed in good condition."
];

const SHIPPING_CLAUSES = [
    "It is understood that the Customer has agreed to the delivery lead time quoted by the Supplier when placing an order for Goods.",
    "The Customer will accept split deliveries from the Supplier.",
    "Delivery of the Goods shall be made to the Customer’s nominated address. The Customer shall make all arrangements necessary to take delivery of the Goods whenever they are tendered for delivery.",
    "Delivery of Goods to a third party nominated by the Customer is deemed to be delivery to the Customer for the purpose of this agreement.",
    "Failure by the Supplier to deliver shall not entitle either party to treat the Contract as repudiated. The Supplier shall not be liable for any loss or damage whatsoever due to the failure by the Supplier to deliver the Goods.",
    "The price for shipping will be determined by Star Promotions in accordance with weight and dimensions of final order."
];

export default function ShippingReturnsPage() {
    return (
        <div className="info_page_wrapper">
            <section className="info_hero_band">
                <div className="sp_container">
                    <nav className="info_breadcrumb" aria-label="Breadcrumb">
                        <Link to="/">Home</Link>
                        <FaChevronRight />
                        <span className="current">Shipping &amp; returns</span>
                    </nav>
                    <motion.div
                        className="info_hero_copy"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, ease: EASE }}
                    >
                        <span className="info_kicker">
                            <FaTruck /> Delivery &amp; Claims
                        </span>
                        <h1>Shipping &amp; returns</h1>
                        <p>
                            Clear guidelines covering inspection windows, decorated product returns, and
                            Australia-wide freight delivery terms.
                        </p>
                    </motion.div>
                </div>
            </section>

            <section className="info_body_section">
                <div className="sp_container info_dual_grid">
                    {/* RETURNS */}
                    <motion.div
                        className="info_card"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: false, amount: "some" }}
                        transition={{ duration: 0.45, ease: EASE }}
                    >
                        <div className="card_section_head">
                            <div className="head_left">
                                <span className="head_icon">
                                    <FaUndoAlt />
                                </span>
                                <div>
                                    <h2>RETURNS</h2>
                                    <small>7-day inspection &amp; claim procedure</small>
                                </div>
                            </div>
                        </div>

                        <ul className="policy_clause_list">
                            {RETURNS_CLAUSES.map((clause, idx) => (
                                <li key={idx}>
                                    <span className="clause_dot" />
                                    {clause}
                                </li>
                            ))}
                        </ul>
                    </motion.div>

                    {/* SHIPPING */}
                    <motion.div
                        className="info_card"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: false, amount: "some" }}
                        transition={{ duration: 0.45, delay: 0.08, ease: EASE }}
                    >
                        <div className="card_section_head">
                            <div className="head_left">
                                <span className="head_icon">
                                    <FaTruck />
                                </span>
                                <div>
                                    <h2>SHIPPING</h2>
                                    <small>Lead times, split deliveries &amp; freight calculation</small>
                                </div>
                            </div>
                        </div>

                        <ul className="policy_clause_list">
                            {SHIPPING_CLAUSES.map((clause, idx) => (
                                <li key={idx}>
                                    <span className="clause_dot" />
                                    {clause}
                                </li>
                            ))}
                        </ul>
                    </motion.div>
                </div>
            </section>
        </div>
    );
};