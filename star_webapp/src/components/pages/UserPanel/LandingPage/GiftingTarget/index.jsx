// src\components\pages\UserPanel\LandingPage\GiftingTarget\index.jsx
import React from "react";
import "./giftingTarget.scss";

export default function GiftingTarget() {
  return (
    <section className="gifting_target_section">
      {/* Animated Santa Sleigh */}
      {/* <div className="santa_container" aria-hidden="true">
        <img
          // src="https://cdn-icons-png.flaticon.com/512/5753/5753282.png"
          src="src/assets/christmas_santa_cart.png"
          alt="Santa Sleigh"
          className="santa_sleigh"
        />
      </div> */}

      <h2 className="section_title">Who are you gifting this Christmas?</h2>

      <div className="target_grid">
        <div className="target_card">
          <div className="card_icon">🤝</div>
          <h3>Thank your clients</h3>
          <p>Treat your clients to exclusive gift hampers, everyday mugs, embroidered caps, glassware, hoodies, polos and stylish caps this holiday season.</p>
          <a className="text_link" href="https://www.starpromotions.com.au/" target="_blank" rel="noopener noreferrer">View Gifts &rarr;</a>
        </div>

        <div className="target_card">
          <div className="card_icon">🛍️</div>
          <h3>Reward your customers</h3>
          <p>Quality mugs, bottles, stubby holders, reusable cups and comfortable caps to thank your customers this holiday season.</p>
          <a className="text_link" href="https://www.starpromotions.com.au/drinkware" target="_blank" rel="noopener noreferrer">View Gifts &rarr;</a>
        </div>

        <div className="target_card">
          <div className="card_icon">👥</div>
          <h3>Look after your team</h3>
          <p>Gift your staff a comfortable polos, caps, sun hats and hoodies to reward hard work and unite the team.</p>
          <a className="text_link" href="https://www.starpromotions.com.au/headwear" target="_blank" rel="noopener noreferrer">View Gifts &rarr;</a>
        </div>
      </div>
    </section>
  );
};