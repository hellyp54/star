// src\components\pages\HomePage\sections\Footer\index.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "react-toastify";
import {
    FaEnvelope,
    FaPhoneAlt,
    FaFacebookF,
    FaTwitter,
    FaYoutube,
    FaArrowRight,
    FaShieldAlt,
    FaAward,
    FaCheckCircle,
    FaCommentDots,
    FaTimes
} from "react-icons/fa";
import "./footer.scss";

const EASE = [0.16, 1, 0.3, 1];

const STATIC_FOOTER_LINKS = {
    information: [
        { label: "Sitemap", path: "/sitemap" },
        { label: "Shipping & returns", path: "/shipping-returns" },
        { label: "Artwork", path: "/artwork" },
        { label: "Privacy notice", path: "/privacy-notice" },
        { label: "Terms and Conditions", path: "/terms-and-conditions" },
        { label: "Contact us", path: "/contact-us" }
    ],
    customerService: [
        { label: "Search", path: "/all-products" },
        { label: "Recently viewed products", path: "/all-products" },
        { label: "Compare products list", path: "/all-products" },
        { label: "New products", path: "/all-products" },
        { label: "Environmental Policy", path: "/environmental-policy" },
        { label: "Ethical Sourcing Policy", path: "/ethical-sourcing-policy" },
        { label: "Fairtrade", path: "/fairtrade" }
    ]
};

const GUEST_ACCOUNT_LINKS = [
    { label: "Login", path: "/login" },
    { label: "Register", path: "/register" },
    { label: "Shopping Cart", path: "/cart" },
    { label: "Forgot Password", path: "/forgot-password" }
];

const USER_ACCOUNT_LINKS = [
    { label: "Profile", path: "/account/profile" },
    { label: "Order History", path: "/account/orders" },
    { label: "Shopping Cart", path: "/cart" },
    { label: "Saved Addresses", path: "/account/addresses" },
    { label: "Update Address", path: "/account/update-address" }
];

const checkIsLoggedIn = () => {
    try {
        const stored = JSON.parse(localStorage.getItem("tokenData"));
        return Boolean(stored?.accessToken);
    } catch {
        return false;
    }
};

export default function Footer() {
    const [email, setEmail] = useState("");
    const [chatOpen, setChatOpen] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(() => checkIsLoggedIn());

    useEffect(() => {
        const syncAuth = () => setIsLoggedIn(checkIsLoggedIn());
        window.addEventListener("authChange", syncAuth);
        window.addEventListener("storage", syncAuth);
        return () => {
            window.removeEventListener("authChange", syncAuth);
            window.removeEventListener("storage", syncAuth);
        };
    }, []);

    const accountLinks = isLoggedIn ? USER_ACCOUNT_LINKS : GUEST_ACCOUNT_LINKS;

    const handleSubscribe = (e) => {
        e.preventDefault();
        if (!email.trim()) return;
        toast.success("Subscribed for discounts & updates!");
        setEmail("");
    };

    return (
        <footer className="modern_sp_footer">
            <div className="sp_container">
                {/* Top Editorial Newsletter & Direct Line Banner */}
                <motion.div
                    className="footer_cta_banner"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: "some" }}
                    transition={{ duration: 0.55, ease: EASE }}
                >
                    <div className="cta_copy">
                        <span className="cta_kicker">Sign Up for Discounts + Updates</span>
                        <h3>Get wholesale deals, new product drops &amp; seasonal catalogues.</h3>
                    </div>

                    <form className="cta_newsletter_form" onSubmit={handleSubscribe}>
                        <input
                            type="email"
                            placeholder="Enter your business email address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            aria-label="Email Address"
                        />
                        <button type="submit">
                            <span>Subscribe</span>
                            <FaArrowRight />
                        </button>
                    </form>
                </motion.div>

                {/* Main Asymmetric Directory */}
                <div className="footer_directory_grid">
                    {/* Left Brand & Social Card */}
                    <motion.div
                        className="footer_brand_panel"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: false, amount: "some" }}
                        transition={{ duration: 0.5, ease: EASE }}
                    >
                        <Link to="/" className="brand_logo_box">
                            <img
                                src="/assets/images/logo.png"
                                alt="Star Promotional Products"
                                className="footer_logo_img"
                            />
                        </Link>

                        <p className="brand_tagline">
                            Plain, customised, and branded promotional products delivered across Australia at
                            wholesale prices.
                        </p>

                        <div className="direct_contact_pills">
                            <a href="tel:1300853435">
                                <FaPhoneAlt />
                                <span>1300 853 435</span>
                            </a>
                            <a href="mailto:sales@starpromotions.com.au">
                                <FaEnvelope />
                                <span>sales@starpromotions.com.au</span>
                            </a>
                        </div>

                        <div className="assurance_badges">
                            <span>
                                <FaAward /> Best Price
                            </span>
                            <span>
                                <FaShieldAlt /> APPA Member
                            </span>
                            <span>
                                <FaCheckCircle /> 100% Guarantee
                            </span>
                        </div>

                        <div className="footer_social_links" aria-label="Social Media">
                            <a href="#facebook" aria-label="Facebook">
                                <FaFacebookF />
                            </a>
                            <a href="#twitter" aria-label="Twitter">
                                <FaTwitter />
                            </a>
                            <a href="#youtube" aria-label="YouTube">
                                <FaYoutube />
                            </a>
                        </div>
                    </motion.div>

                    {/* Right 3 Navigation Columns */}
                    <div className="footer_nav_columns">
                        <motion.div
                            className="nav_col"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: false, amount: "some" }}
                            transition={{ duration: 0.5, delay: 0.06, ease: EASE }}
                        >
                            <h4>Information</h4>
                            <ul>
                                {STATIC_FOOTER_LINKS.information.map((item) => (
                                    <li key={item.label}>
                                        <Link to={item.path}>{item.label}</Link>
                                    </li>
                                ))}
                            </ul>
                        </motion.div>

                        <motion.div
                            className="nav_col"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: false, amount: "some" }}
                            transition={{ duration: 0.5, delay: 0.12, ease: EASE }}
                        >
                            <h4>Customer Service</h4>
                            <ul>
                                {STATIC_FOOTER_LINKS.customerService.map((item) => (
                                    <li key={item.label}>
                                        <Link to={item.path}>{item.label}</Link>
                                    </li>
                                ))}
                            </ul>
                        </motion.div>

                        <motion.div
                            className="nav_col"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: false, amount: "some" }}
                            transition={{ duration: 0.5, delay: 0.18, ease: EASE }}
                        >
                            <h4>My Account</h4>
                            <ul>
                                {accountLinks.map((item) => (
                                    <li key={item.label}>
                                        <Link to={item.path}>{item.label}</Link>
                                    </li>
                                ))}
                            </ul>
                        </motion.div>
                    </div>
                </div>

                {/* Minimal Legal Strip */}
                <div className="footer_legal_bar">
                    <p>Powered by <a href='https://www.nopcommerce.com/' target="_blank">nopCommerce</a>. Copyright &copy; {new Date().getFullYear()} StarPromotions. All rights reserved.</p>
                    <span>Support Center &bull; Australia-Wide Delivery</span>
                </div>
            </div>

            {/* Floating Live Support Chat */}
            <div className="floating_support_widget">
                <AnimatePresence>
                    {chatOpen && (
                        <motion.div
                            className="chat_popover"
                            initial={{ opacity: 0, y: 12, scale: 0.94 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 12, scale: 0.94 }}
                            transition={{ duration: 0.22, ease: EASE }}
                        >
                            <button
                                type="button"
                                className="popover_close"
                                onClick={() => setChatOpen(false)}
                                aria-label="Close message"
                            >
                                <FaTimes />
                            </button>
                            <p>
                                Hi there! Welcome. Let me know if you have any questions about the product or
                                pricing.
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>

                <motion.button
                    type="button"
                    className="support_fab"
                    whileHover={{ scale: 1.07 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => setChatOpen((prev) => !prev)}
                    aria-label="Open support chat"
                >
                    <FaCommentDots />
                </motion.button>
            </div>
        </footer>
    );
}