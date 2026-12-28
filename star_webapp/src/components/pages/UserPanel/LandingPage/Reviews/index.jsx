// src\components\pages\UserPanel\LandingPage\Reviews\index.jsx
import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import './reviews.scss';

export default function Reviews() {
    const reviewsData = [
        {
            id: 1,
            text: "Absolutely thrilled with our order! The custom hoodies came out perfectly, and the embroidery is top-notch. Will definitely order again.",
            name: "Seroh Jenkins",
            role: "Marketing Director, TechCorp",
            // image: "https://i.pravatar.cc/150?img=32"
            image: "assets/images/review_img_5.png",
        },
        {
            id: 2,
            text: "Fast turnaround and excellent customer service. The travel mugs were a huge hit at our annual conference. Highly recommended!",
            name: "David Chen",
            role: "Event Coordinator, BuildCo",
            // image: "https://i.pravatar.cc/150?img=11",
            image: "assets/images/review_img_2.png",
        },
        {
            id: 3,
            text: "We've used Star Promotions for all our corporate gifts this year. The quality of the merchandise and the printing is unmatched.",
            name: "Emma Watson",
            role: "HR Manager, GreenLife",
            // image: "https://i.pravatar.cc/150?img=44",
            image: "assets/images/review_img_1.webp",
        },
        {
            id: 4,
            text: "Great communication throughout the design process. Our marquee looks fantastic and really stands out at trade shows.",
            name: "Michael Smith",
            role: "Founder, PeakFitness",
            // image: "https://i.pravatar.cc/150?img=15",
            image: "assets/images/review_img_4.png",
        }
    ];

    return (
        <section className="reviews_section">
            <h2 className="section_title">Customer Reviews</h2>
            <div className="slider_wrap">
                <Swiper
                    modules={[Pagination]}
                    spaceBetween={30}
                    slidesPerView={1}
                    pagination={{ type: "bullets", clickable: true }}
                    breakpoints={{
                        768: { slidesPerView: 2 },
                        1024: { slidesPerView: 3 }
                    }}
                >
                    {reviewsData.map((review) => (
                        <SwiperSlide key={review.id}>
                            <div className="review_card">
                                <div className="quote_icon">"</div>
                                <p className="review_text">"{review.text}"</p>
                                <div className="reviewer_info">
                                    <div className="details">
                                        <strong>{review.name}</strong>
                                        <span>{review.role}</span>
                                    </div>
                                    <div className="reviewer_photo">
                                        <img src={review.image} alt={`${review.name} photo`} />
                                    </div>
                                </div>
                            </div>
                        </SwiperSlide>
                    ))}
                </Swiper>
            </div>
        </section>
    );
};