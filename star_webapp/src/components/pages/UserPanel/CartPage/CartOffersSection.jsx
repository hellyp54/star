// src\components\pages\UserPanel\CartPage\CartOffersSection.jsx
import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import {
    FaTag,
    FaCheckCircle,
    FaLock,
    FaCalendarAlt,
    FaChevronLeft,
    FaChevronRight
} from "react-icons/fa";

const formatCurrency = (val) =>
    Number(val || 0).toLocaleString("en-AU", {
        style: "currency",
        currency: "AUD",
        minimumFractionDigits: 2
    });

export default function CartOffersSection({
    offers = [],
    subTotal = 0,
    appliedCoupon = null,
    onSelectOffer = () => { },
    onRemoveOffer = () => { }
}) {
    const activeOffers = offers.filter((o) => o.status === "Active");
    if (activeOffers.length === 0) return null;

    return (
        <div className="cart_available_offers">
            <div className="avail_offers_head">
                <span className="head_title">
                    <FaTag /> Available Offers for Your Cart ({activeOffers.length})
                </span>

                {activeOffers.length > 1 && (
                    <div className="cart_offers_nav">
                        <button
                            type="button"
                            className="cart_offers_prev"
                            aria-label="Previous offer"
                        >
                            <FaChevronLeft />
                        </button>
                        <button
                            type="button"
                            className="cart_offers_next"
                            aria-label="Next offer"
                        >
                            <FaChevronRight />
                        </button>
                    </div>
                )}
            </div>

            <Swiper
                modules={[Navigation, Pagination, Autoplay]}
                navigation={{
                    prevEl: ".cart_offers_prev",
                    nextEl: ".cart_offers_next"
                }}
                pagination={{ clickable: true }}
                autoplay={{
                    delay: 4800,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: true
                }}
                observer={true}
                observeParents={true}
                spaceBetween={12}
                slidesPerView={1}
                breakpoints={{
                    576: { slidesPerView: 1.25, spaceBetween: 12 },
                    640: { slidesPerView: 2, spaceBetween: 14 },
                    1025: { slidesPerView: 2, spaceBetween: 14 }
                }}
                className="cart_offers_swiper"
            >
                {activeOffers.map((offer) => {
                    const minOrder = Number(offer.minOrderValue || 0);
                    const isEligible = subTotal >= minOrder;
                    const amountNeeded = Math.max(0, minOrder - subTotal);
                    const isApplied = appliedCoupon?.code === offer.code;

                    const discountBadge =
                        offer.discountType === "percentage"
                            ? `${offer.discountValue}% OFF`
                            : `$${Number(offer.discountValue).toFixed(0)} OFF`;

                    return (
                        <SwiperSlide key={offer.id}>
                            <div
                                className={`cart_offer_card ${isApplied ? "is_applied" : ""} ${!isEligible ? "is_locked" : ""
                                    }`}
                            >
                                <div className="offer_card_top">
                                    <span className="offer_discount_pill">{discountBadge}</span>
                                    <code className="offer_code_tag">{offer.code}</code>
                                </div>

                                <strong className="offer_card_title">{offer.title}</strong>
                                <p className="offer_card_desc">{offer.description}</p>

                                <div className="offer_card_meta">
                                    <span>
                                        Min. {minOrder > 0 ? formatCurrency(minOrder) : "No Min."}
                                        {offer.maxDiscount ? ` • Cap $${offer.maxDiscount}` : ""}
                                    </span>
                                    <span>
                                        <FaCalendarAlt /> Ends {offer.endDate}
                                    </span>
                                </div>

                                <div className="offer_card_foot">
                                    {isApplied ? (
                                        <button
                                            type="button"
                                            className="offer_apply_btn applied"
                                            onClick={onRemoveOffer}
                                        >
                                            <FaCheckCircle /> Applied (Remove)
                                        </button>
                                    ) : isEligible ? (
                                        <button
                                            type="button"
                                            className="offer_apply_btn ready"
                                            onClick={() => onSelectOffer(offer)}
                                        >
                                            Apply {offer.code}
                                        </button>
                                    ) : (
                                        <span className="offer_unlock_hint">
                                            <FaLock /> Add {formatCurrency(amountNeeded)} more to
                                            unlock
                                        </span>
                                    )}
                                </div>
                            </div>
                        </SwiperSlide>
                    );
                })}
            </Swiper>
        </div>
    );
};