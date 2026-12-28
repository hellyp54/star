// src\components\pages\UserPanel\LandingPage\FooterSection\index.jsx
import React from "react";
import "./footerSection.scss";

export default function FooterSection(props) {
    const { scrollToQuoteForm } = props;

    return (
        <footer className="footer_section">
            <div className="footer_cta">
                {/* Decorative Christmas Trees */}
                {/* <img
                    src="assets/images/christmas_tree.png"
                    alt="Christmas Tree Decoration"
                    className="christmas_tree tree_left"
                    aria-hidden="true"
                />
                <img
                    src="assets/images/santa_with_gift.png"
                    alt="Christmas Tree Decoration"
                    className="christmas_tree tree_right"
                    aria-hidden="true"
                /> */}

                <div className="cta_content">
                    <h2>Don't leave Christmas gifting to the last minute.</h2>
                    <p>Get your free quote and artwork proof today.</p>
                    <div className="btn_wrap">
                        <button className="gold_btn" onClick={scrollToQuoteForm}>Get a Free Quote</button>
                        <a href="tel:1300853435" className="red_btn" style={{ textDecoration: 'none' }}>
                            Call 1300 853 435
                        </a>
                    </div>
                </div>
            </div>
            <div className="footer_bottom">
                <p>
                    Star Promotional Products | <a href="tel:1300853435">1300 853 435</a>{" "}
                    |{" "}
                    <a href="mailto:sales@starpromotions.com.au">
                        sales@starpromotions.com.au
                    </a>{" "}
                    | <a href="#">Privacy policy</a>
                </p>
            </div>
        </footer>
    );
};