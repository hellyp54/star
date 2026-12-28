// src\components\pages\UserPanel\LandingPage\index.jsx
import React from "react";
import TopBar from "./TopBar";
import Header from "./Header";
import HeroSection from "./HeroSection";
import Features from "./Features";
import GiftingTarget from "./GiftingTarget";
import ProductRanges from "./ProductRanges";
// import BudgetIdeas from './BudgetIdeas';
import Timeline from "./Timeline";
import BrandingOptions from "./BrandingOptions";
import Comparison from "./Comparison";
import Reviews from "./Reviews";
import FAQ from "./FAQ";
import FooterSection from "./FooterSection";
import "./landingPage.scss";

export default function LandingPage() {
  const scrollToQuoteForm = () => {
    const formElement = document.getElementById("quote-form");
    if (formElement) {
      formElement.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="landing_page_wrapper">
      <TopBar />
      <Header />
      <HeroSection />
      <Features />
      <GiftingTarget />
      <ProductRanges />
      {/* <BudgetIdeas /> */}

      <div className="split_section_wrapper">
        <div className="split_section_container">
          <Timeline />
          <div className="divider"></div>
          <BrandingOptions />
        </div>
      </div>

      <Comparison />
      <Reviews />
      <FAQ />
      <FooterSection scrollToQuoteForm={scrollToQuoteForm} />
    </div>
  );
}
