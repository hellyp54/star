// src\components\pages\UserPanel\LandingPage\TopBar\index.jsx
import React from "react";
import "./topBar.scss";

export default function TopBar() {
  const MarqueeContent = () => (
    <div className="marquee_content">
      <span className="marquee_item">
        Order by 31<sup>st</sup> Nov, 2026 for Christmas delivery | Free quote + artwork proof | Call <a href="tel:1300853435">1300 853 435</a>
      </span>
      <span className="marquee_item">
        Order by 31<sup>st</sup> Nov, 2026 for Christmas delivery | Free quote + artwork proof | Call <a href="tel:1300853435">1300 853 435</a>
      </span>
    </div>
  );

  return (
    <div className="top_bar_section">
      <div className="marquee_wrapper">
        <div className="marquee_track">
          <MarqueeContent />
          <MarqueeContent aria-hidden="true" />
        </div>
      </div>
    </div>
  );
};