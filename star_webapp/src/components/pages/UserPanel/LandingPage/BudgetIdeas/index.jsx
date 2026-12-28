// src\components\pages\UserPanel\LandingPage\BudgetIdeas\index.jsx
import React from 'react';
import './budgetIdeas.scss';

export default function BudgetIdeas() {
    return (
        <section className="budget_ideas_section">
            <h2 className="section_title">Gift ideas by budget</h2>
            <div className="budget_grid">
                <div className="budget_card">
                    <div className="card_header">
                        <h3>Crowd pleasers</h3>
                        <span className="price_tag">$__ - $__</span>
                    </div>
                    <p>Stubby holders, lanyards, caps</p>
                    <div className="price_range">per unit</div>
                </div>
                <div className="budget_card featured">
                    <div className="featured_label">Most Popular</div>
                    <div className="card_header">
                        <h3>Everyday favourites</h3>
                        <span className="price_tag">$__ - $__</span>
                    </div>
                    <p>Bottles, mugs, polos, sun hats</p>
                    <div className="price_range">per unit</div>
                </div>
                <div className="budget_card">
                    <div className="card_header">
                        <h3>Premium client gifts</h3>
                        <span className="price_tag">$__ - $__</span>
                    </div>
                    <p>Glassware, hoodies, travel mugs</p>
                    <div className="price_range">per unit</div>
                </div>
            </div>
        </section>
    );
};