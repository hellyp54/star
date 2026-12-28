// src\components\pages\UserPanel\HomePage\sections\PopularCategories\index.jsx
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import CustomButton from "../../../../../CustomCompos/CustomButton";
import "./popularCategories.scss";

const EASE = [0.16, 1, 0.3, 1];

export default function PopularCategories() {
    const navigate = useNavigate();
    const [popularCategories, setPopularCategories] = useState([]);

    useEffect(() => {
        // Replace with your GET API call: const { data } = await apiNoToken.get("/categories/popular");
        setPopularCategories([
            {
                id: "bags",
                title: "Bags",
                count: "1,316 products",
                path: "/bags",
                image:
                    "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=400&q=80"
            },
            {
                id: "headwear",
                title: "Headwear",
                count: "514 products",
                path: "/headwear",
                image:
                    "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=400&q=80"
            },
            {
                id: "drink-bottles",
                title: "Drink Bottles",
                count: "943 products",
                path: "/drinkware/insulated-bottles",
                image:
                    "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=400&q=80"
            },
            {
                id: "umbrellas",
                title: "Umbrellas",
                count: "79 products",
                path: "/more-products/umbrellas",
                image:
                    "https://images.unsplash.com/photo-1520697830682-bbb6e85e2b0b?auto=format&fit=crop&w=400&q=80"
            },
            {
                id: "clothing",
                title: "Clothing",
                count: "2,727 products",
                path: "/clothing",
                image:
                    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=400&q=80"
            },
            {
                id: "usb-tech",
                title: "USB & Tech",
                count: "907 products",
                path: "/more-products/tech-powerbanks",
                image:
                    "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=400&q=80"
            },
            {
                id: "pens-pencils",
                title: "Pens & Pencils",
                count: "956 products",
                path: "/more-products/pens-stationery",
                image:
                    "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=400&q=80"
            },
            {
                id: "office-stationery",
                title: "Office Stationery",
                count: "719 products",
                path: "/exhibitions-events/conference-folders",
                image:
                    "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=400&q=80"
            }
        ]);
    }, []);

    return (
        <section className="popular_categories_section">
            <div className="sp_container">
                <motion.div
                    className="pop_cat_header"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: "some" }}
                    transition={{ duration: 0.5, ease: EASE }}
                >
                    <span className="pop_kicker">EXPLORE OUR RANGE</span>
                    <h2>
                        <em>Popular</em> Categories
                    </h2>
                </motion.div>

                <div className="pop_cat_grid">
                    {popularCategories.map((cat, idx) => (
                        <motion.div
                            key={cat.id}
                            initial={{ opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: false, amount: "some" }}
                            transition={{ duration: 0.4, delay: (idx % 4) * 0.05, ease: EASE }}
                        >
                            <Link to={cat.path} className="pop_cat_card">
                                <div className="cat_text_col">
                                    <h3>{cat.title}</h3>
                                    <span>{cat.count}</span>
                                </div>
                                <div className="cat_img_col">
                                    <img src={cat.image} alt={cat.title} loading="lazy" />
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </div>

                <motion.div
                    className="pop_cat_footer"
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: "some" }}
                    transition={{ duration: 0.45, ease: EASE }}
                >
                    <div className="pop_cta_buttons">
                        <CustomButton
                            btnTitle="Shop 3 Day Express"
                            btnStyle="btn_navy_filled"
                            btnSize="size_sm"
                            btnClick={() => navigate("/all-products?q=express")}
                            className="btn_mobile_full"
                        />
                        <CustomButton
                            btnTitle="Show All Products"
                            btnStyle="btn_white_outline"
                            btnSize="size_sm"
                            btnClick={() => navigate("/all-products")}
                            className="btn_mobile_full"
                        />
                    </div>

                    {/* <div className="pop_trust_perks">
                        <span>
                            <i className="perk_dot" /> No Setup Fees
                        </span>
                        <span>
                            <i className="perk_dot" /> Free quote within 60 minutes
                        </span>
                        <span>
                            <i className="perk_dot" /> Best Price Guarantee
                        </span>
                    </div> */}
                </motion.div>
            </div>
        </section>
    );
};