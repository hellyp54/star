// src\components\pages\UserPanel\LandingPage\BrandingOptions\index.jsx
import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import './brandingOptions.scss';

export default function BrandingOptions() {
    const options = [
        { name: "Embroidery", applies: "Headwear, bags", img: "assets/images/inHouse_embroidery.webp" },
        { name: "Screen Print", applies: "Events, bags", img: "assets/images/inHouse_screenPrint.webp" },
        { name: "Digital Transfer", applies: "Headwear, bags", img: "assets/images/inHouse_digitalTransfer.webp" },
        { name: "Laser Engraving", applies: "Drinkware, metal items", img: "assets/images/inHouse_laserEngraving.webp" },
        { name: "Sublimation", applies: "Drinkware, events", img: "assets/images/inHouse_sublimation.webp" },
        { name: "Pad Print", applies: "Drinkware, small items", img: "assets/images/inHouse_padPrint.webp" }
    ];

    return (
        <section className="branding_options_section">
            <h2 className="section_title">🎁 In-house branding</h2>
            <div className="branding_slider_wrap">
                <Swiper
                    modules={[Autoplay, Pagination]}
                    spaceBetween={24}
                    slidesPerView={1}
                    autoplay={{
                        delay: 2500, // Changes every 2.5 seconds
                        disableOnInteraction: false,
                        pauseOnMouseEnter: true,
                    }}
                    pagination={{ type: "bullets", clickable: true }}
                    breakpoints={{
                        // Mobile landscape and up
                        480: { slidesPerView: 2 },
                        // Desktop
                        1024: { slidesPerView: 1 }
                    }}
                >
                    {options.map((opt, i) => (
                        <SwiperSlide key={i}>
                            <div className="branding_card">
                                <div className='branding_img'>
                                    <img src={opt.img} alt={opt.name} />
                                </div>
                                <h4>{opt.name}</h4>
                                <p>{opt.applies}</p>
                            </div>
                        </SwiperSlide>
                    ))}
                </Swiper>
            </div>
        </section>
    );
};