// src\components\pages\UserPanel\LandingPage\ProductRanges\index.jsx
import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "./productRanges.scss";

export default function ProductRanges() {
  const products = [
    {
      title: "Drinkware",
      imgUrl: "assets/images/drinkware.webp",
      items: [
        "Drink Bottles",
        "Mugs & Travel Mugs",
        "Reusable Coffee Cups",
        "Glassware & Stubbies",
      ],
      link: "https://www.starpromotions.com.au/drinkware",
    },
    {
      title: "Headwear",
      imgUrl: "assets/images/headware.webp",
      items: [
        "Baseball & Trucker Caps",
        "Bucket & Sun Hats",
        "Visors & Straw Hats",
        "Beanies",
      ],
      link: "https://www.starpromotions.com.au/headwear",
    },
    {
      title: "Bags",
      imgUrl: "assets/images/bags.webp",
      items: ["Tote Bags", "Travel Bags", "Satchels Bags", "Drawstring Bags"],
      link: "https://www.starpromotions.com.au/bags",
    },
    {
      title: "Gift Hampers",
      imgUrl: "assets/images/corporate_star.png",
      items: [
        "Statesman Gift Set",
        "Jute Gift Bags",
        "Notebook & Pen Set",
        "Leather Wallet & Belt",
      ],
      link: "https://www.starpromotions.com.au/search?q=gift",
    },
  ];

  return (
    <section className="product_ranges_section">
      <h2 className="section_title">🎄 Pick your Christmas Giveaway</h2>
      <div className="slider_wrap">
        <Swiper
          modules={[Pagination]}
          spaceBetween={24}
          slidesPerView={1}
          pagination={{ type: "bullets", clickable: true }}
          breakpoints={{
            600: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
        >
          {products.map((prod, idx) => (
            <SwiperSlide key={idx}>
              <div className="product_range_card">
                <div className="img_mockup">
                  <img src={prod.imgUrl} alt={prod.title} />
                </div>
                <div className="card_content">
                  <h3>{prod.title}</h3>
                  <ul>
                    {prod.items.map((it, i) => (
                      <li key={i}>{it}</li>
                    ))}
                  </ul>
                  {/* <p className="pricing_info">From $__ per unit | Min __</p> */}
                  <a
                    className="action_btn"
                    href={prod.link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Get Quote Now
                  </a>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}
