// src\components\pages\UserPanel\LandingPage\Header\index.jsx
import React from "react";
import "./header.scss";

export default function Header() {
  return (
    <header className="header_section">
      <div className="logo_block">
        <img src={"assets/images/logo.png"} alt="Star Promotions Logo" />
      </div>
      <div className="action_block">
        <a href="tel:1300853435" className="contact_number">
          1300 853 435
        </a>
        {/* <button className="quote_btn">Get a Free Quote</button> */}
      </div>
    </header>
  );
}
