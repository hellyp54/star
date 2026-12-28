// src\components\pages\UserPanel\HomePage\index.jsx
import React from "react";
import HeroSection from "./sections/HeroSection";
import PopularCategories from "./sections/PopularCategories";
import OffersSlider from "./sections/OffersSlider";
import FeaturedSlider from "./sections/FeaturedSlider";
import WhyChooseUs from "./sections/WhyChooseUs";
import ClientsWeServe from "./sections/ClientsWeServe";
import AreasWeServe from "./sections/AreasWeServe";
import WholesaleBanner from "./sections/WholesaleBanner";
import "./homePage.scss";

export default function HomePage() {
    return (
        <div className="home_page_container">
            <HeroSection />
            <PopularCategories />
            <OffersSlider />
            <FeaturedSlider />
            <WhyChooseUs />
            <ClientsWeServe />
            <AreasWeServe />
            <WholesaleBanner />
        </div>
    );
};