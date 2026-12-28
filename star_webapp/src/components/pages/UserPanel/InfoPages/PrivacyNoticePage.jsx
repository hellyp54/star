// src\components\pages\UserPanel\InfoPages\PrivacyNoticePage.jsx
import React from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
    FaChevronRight,
    FaUserShield,
    FaDatabase,
    FaShareAlt,
    FaChartLine,
    FaSyncAlt,
    FaKey,
    FaPhoneAlt,
    FaMapMarkerAlt,
    FaGlobe,
    FaHeadset
} from "react-icons/fa";
import "./infoPages.scss";

const EASE = [0.16, 1, 0.3, 1];

export default function PrivacyNoticePage() {
    return (
        <div className="info_page_wrapper">
            <section className="info_hero_band">
                <div className="sp_container">
                    <nav className="info_breadcrumb" aria-label="Breadcrumb">
                        <Link to="/">Home</Link>
                        <FaChevronRight />
                        <span className="current">Privacy notice</span>
                    </nav>
                    <motion.div
                        className="info_hero_copy"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, ease: EASE }}
                    >
                        <span className="info_kicker">
                            <FaUserShield /> Privacy Notice
                        </span>
                        <h1>Privacy notice</h1>
                        <p>
                            StarPromotions is committed to providing you with the best possible customer
                            service experience.
                        </p>
                    </motion.div>
                </div>
            </section>

            <section className="info_body_section">
                <div className="sp_container info_stack">
                    <div className="policy_cards_grid">
                        <motion.article
                            className="policy_mini_card full_span"
                            initial={{ opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: false, amount: "some" }}
                            transition={{ duration: 0.45, ease: EASE }}
                        >
                            <span className="mini_icon">
                                <FaShareAlt />
                            </span>
                            <h3>Sharing of your personal information</h3>
                            <p>
                                We may occasionally hire other companies to provide services on our behalf,
                                including but not limited to processing transactions or customer freight
                                shipping. Those companies will be permitted to obtain only the personal
                                information they need to deliver the service. StarPromotions takes reasonable
                                steps to ensure that these organisations are bound by confidentiality and
                                privacy obligations in relation to the protection of your personal
                                information.
                            </p>
                        </motion.article>

                        <motion.article
                            className="policy_mini_card"
                            initial={{ opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: false, amount: "some" }}
                            transition={{ duration: 0.45, ease: EASE }}
                        >
                            <span className="mini_icon">
                                <FaDatabase />
                            </span>
                            <h3>Collection of your personal information</h3>
                            <p>
                                We collect information from you when you register on our site, place an order,
                                subscribe to our newsletter, respond to a survey or fill out a form. When
                                ordering or registering on our site. You may be asked to enter your name,
                                e-mail address, mailing address or phone number. You may, however, visit our
                                site anonymously. Additionally, our web servers keep log data that record
                                information each time a user accesses those servers. The log data includes
                                information about the nature of each access, including your IP address.
                            </p>
                            <p>
                                This information is collected for analysis and evaluation in order to help us
                                improve our site and the services and products we provide. This data will not
                                be used in association with any other personal information.
                            </p>
                        </motion.article>

                        <motion.article
                            className="policy_mini_card"
                            initial={{ opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: false, amount: "some" }}
                            transition={{ duration: 0.45, delay: 0.06, ease: EASE }}
                        >
                            <span className="mini_icon">
                                <FaChartLine />
                            </span>
                            <h3>Use of your personal information</h3>
                            <p>
                                For each visitor to reach the site, we expressively collect the following
                                non-personally identifiable information, including but not limited to browser
                                type, version and language, operating system, pages viewed while browsing the
                                Site, page access times and referring website address. This collected
                                information is used internally for the purpose of:
                            </p>
                            <ul>
                                <li>gauging visitor traffic and trends</li>
                                <li>developing a better user experience on our website</li>
                                <li>providing better customer service</li>
                                <li>to administer a contest, promotion, survey or other site feature</li>
                                <li>to send periodic emails</li>
                            </ul>
                            <p style={{ marginTop: 10 }}>
                                From time to time, we may use customer information for new, unanticipated uses
                                not previously disclosed in our privacy notice. If our information practices
                                change at some time in the future we will use for these new purposes only,
                                data collected from the time of the policy change forward will adhere to our
                                updated practices.
                            </p>
                        </motion.article>

                        <motion.article
                            className="policy_mini_card"
                            initial={{ opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: false, amount: "some" }}
                            transition={{ duration: 0.45, ease: EASE }}
                        >
                            <span className="mini_icon">
                                <FaSyncAlt />
                            </span>
                            <h3>Changes to this Privacy Policy</h3>
                            <p>
                                StarPromotions reserves the right to make amendments to this Privacy Policy at
                                any time. If you have objections to the Privacy Policy, you should not access
                                or use the Site.
                            </p>
                        </motion.article>

                        <motion.article
                            className="policy_mini_card"
                            initial={{ opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: false, amount: "some" }}
                            transition={{ duration: 0.45, delay: 0.06, ease: EASE }}
                        >
                            <span className="mini_icon">
                                <FaKey />
                            </span>
                            <h3>Accessing Your Personal Information</h3>
                            <p>
                                You have a right to access your personal information, subject to exceptions
                                allowed by law. If you would like to do so, please let us know. You may be
                                required to put your request in writing for security reasons. StarPromotions
                                reserves the right to charge a fee for searching for, and providing access to,
                                your information on a per request basis.
                            </p>
                        </motion.article>
                    </div>

                    <motion.div
                        className="info_callout_strip"
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: false, amount: "some" }}
                        transition={{ duration: 0.45, ease: EASE }}
                    >
                        <div className="callout_header">
                            <span className="callout_icon">
                                <FaHeadset />
                            </span>
                            <div className="callout_intro">
                                <h3>Contacting us</h3>
                                <p>
                                    StarPromotions welcomes your comments regarding this Privacy Policy. If
                                    you have any questions about this Privacy Policy and would like further
                                    information, please contact us by any of the following means during
                                    business hours Monday to Friday.
                                </p>
                            </div>
                        </div>

                        <div className="callout_channels_grid">
                            <a href="tel:1300853435" className="callout_channel_item">
                                <span className="item_ico">
                                    <FaPhoneAlt />
                                </span>
                                <div className="item_text">
                                    <span className="item_lbl">Call</span>
                                    <span className="item_val">1300 853 435</span>
                                </div>
                            </a>

                            <div className="callout_channel_item">
                                <span className="item_ico">
                                    <FaMapMarkerAlt />
                                </span>
                                <div className="item_text">
                                    <span className="item_lbl">Post</span>
                                    <span className="item_val">Attn: Privacy Policy, StarPromotions</span>
                                </div>
                            </div>

                            <a
                                href="https://www.starpromotions.com.au/"
                                target="_blank"
                                rel="noreferrer"
                                className="callout_channel_item"
                            >
                                <span className="item_ico">
                                    <FaGlobe />
                                </span>
                                <div className="item_text">
                                    <span className="item_lbl">E-mail / Website</span>
                                    <span className="item_val">www.starpromotions.com.au</span>
                                </div>
                            </a>
                        </div>
                    </motion.div>
                </div>
            </section>
        </div>
    );
};