// src\components\pages\UserPanel\LandingPage\Features\index.jsx
import React from 'react';
import './features.scss';

export default function Features() {
    const features = [
        "100% Quality Guarantee", "Low Price Guarantee", "Free Artwork Proof",
        "Australia-Wide Delivery", "After-Sales Support"
    ];
    return (
        <div className="features_bar_section">
            <div className="features_container">
                {features.map((item, i) => (
                    <span key={i} className="feature_item">
                        <span className="check_icon">✓</span> {item}
                    </span>
                ))}
            </div>
        </div>
    );
};