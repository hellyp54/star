// src\components\pages\UserPanel\InfoPages\SitemapPage.jsx
import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
    FaChevronRight,
    FaSitemap,
    FaHome,
    FaSearch,
    FaEnvelope,
    FaUserCircle,
    FaThLarge,
    FaIndustry,
    FaBoxOpen,
    FaArrowRight
} from "react-icons/fa";
import CustomDropdown from "../../../CustomCompos/CustomDropdown";
import CustomPagination from "../../../CustomCompos/CustomPagination";
import "./infoPages.scss";

const EASE = [0.16, 1, 0.3, 1];

export default function SitemapPage() {
    const [categories, setCategories] = useState([]);
    const [manufacturers, setManufacturers] = useState([]);
    const [products, setProducts] = useState([]);

    const [productSearch, setProductSearch] = useState("");
    const [selectedCatFilter, setSelectedCatFilter] = useState("all");
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(12);

    useEffect(() => {
        // Replace with your GET /sitemap API call
        setCategories([
            {
                name: "Bags",
                slug: "bags",
                subCategories: [
                    { name: "Backpacks", slug: "backpacks" },
                    { name: "Bum Bags", slug: "bum-bags" },
                    { name: "Tote Bags", slug: "tote-bags" },
                    { name: "Cooler Bags", slug: "cooler-bags" },
                    { name: "Duffle Bags", slug: "duffle-bags" },
                    { name: "Satchels", slug: "satchels" }
                ]
            },
            {
                name: "Clothing",
                slug: "clothing",
                subCategories: [
                    { name: "Polo Shirts", slug: "polo-shirts" },
                    { name: "T-Shirts", slug: "t-shirts" },
                    { name: "Hoodies & Fleeces", slug: "hoodies-fleeces" },
                    { name: "Corporate Shirts", slug: "corporate-shirts" },
                    { name: "Workwear", slug: "workwear" }
                ]
            },
            {
                name: "Drinkware",
                slug: "drinkware",
                subCategories: [
                    { name: "Coffee Cups", slug: "coffee-cups" },
                    { name: "Insulated Bottles", slug: "insulated-bottles" },
                    { name: "Ceramic Mugs", slug: "ceramic-mugs" },
                    { name: "Stubby Holders", slug: "stubby-holders" }
                ]
            },
            {
                name: "Exhibitions & Events",
                slug: "exhibitions-events",
                subCategories: [
                    { name: "Lanyards", slug: "lanyards" },
                    { name: "Pull-Up Banners", slug: "pull-up-banners" },
                    { name: "Tablecloths", slug: "tablecloths" },
                    { name: "Conference Folders", slug: "conference-folders" }
                ]
            },
            {
                name: "Fun & Games",
                slug: "fun-games",
                subCategories: [
                    { name: "Stress Balls", slug: "stress-balls" },
                    { name: "Plush Toys", slug: "plush-toys" },
                    { name: "Beach & Outdoor", slug: "beach-outdoor" }
                ]
            },
            {
                name: "Headwear",
                slug: "headwear",
                subCategories: [
                    { name: "Baseball Caps", slug: "baseball-caps" },
                    { name: "Bucket Hats", slug: "bucket-hats" },
                    { name: "Beanies", slug: "beanies" }
                ]
            }
        ]);

        setManufacturers([
            {name: "Teezcot", slug: 'https://www.teezcot.com/'},
            {name: "Biz Collection", slug: 'https://www.google.com/'},
            {name: "Trends Collection", slug: 'https://www.google.com/'},
            {name: "JB's Wear", slug: 'https://www.google.com/'},
            {name: "AS Colour", slug: 'https://www.google.com/'},
            {name: "Grace Collection", slug: 'https://www.google.com/'},
            {name: "Legend Life", slug: 'https://www.google.com/'},
            {name: "Winning Spirit", slug: 'https://www.google.com/'},
            {name: "Headwear24", slug: 'https://www.google.com/'},
        ]);

        setProducts([
            { name: "Metal Ruler - 30cm", category: "Office", path: "/more-products/pens-stationery/metal-ruler-30cm" },
            { name: "5 Metre Tape Measure", category: "Tools", path: "/more-products/pens-stationery/5-metre-tape-measure" },
            { name: "750ml Vacuum Flask", category: "Drinkware", path: "/drinkware/insulated-bottles/750ml-vacuum-flask" },
            { name: "Academy Womens Short Sleeve Polo", category: "Clothing", path: "/clothing/polo-shirts/academy-womens-short-sleeve-polo" },
            { name: "Basis Womens Hoodie", category: "Clothing", path: "/clothing/hoodies-fleeces/basis-womens-hoodie" },
            { name: "Aeronaut Backpack 25", category: "Bags", path: "/bags/backpacks/aeronaut-backpack-25" },
            { name: "Bobby Hero Backpack", category: "Bags", path: "/bags/backpacks/bobby-hero-backpack" },
            { name: "ARCHER Soft-Touch Daily Backpack", category: "Bags", path: "/bags/backpacks/archer-soft-touch-daily-backpack" },
            { name: "Bell Backpack", category: "Bags", path: "/bags/backpacks/bell-backpack" },
            { name: "Executive Pique Corporate Polo", category: "Clothing", path: "/clothing/polo-shirts/executive-pique-corporate-polo" },
            { name: "Heavyweight Event Promotional Tee", category: "Clothing", path: "/clothing/t-shirts/heavyweight-event-promotional-tee" },
            { name: "Summit Vacuum Insulated Bottle 750ml", category: "Drinkware", path: "/drinkware/insulated-bottles/summit-vacuum-insulated-bottle-750ml" },
            { name: "Eco Calico Conference Tote Bag", category: "Bags", path: "/bags/tote-bags/eco-calico-conference-tote-bag" },
            { name: "Structured 6-Panel Corporate Cap", category: "Headwear", path: "/headwear/baseball-caps/structured-6-panel-cap" },
            { name: "Sublimated Event Lanyard 20mm", category: "Events", path: "/exhibitions-events/lanyards/sublimated-event-lanyard" }
        ]);
    }, []);

    const categoryFilterOptions = useMemo(() => {
        const uniqueCats = [...new Set(products.map((p) => p.category))];
        return [
            { label: "All Product Categories", value: "all" },
            ...uniqueCats.map((c) => ({ label: c, value: c }))
        ];
    }, [products]);

    const filteredProducts = useMemo(() => {
        const q = productSearch.trim().toLowerCase();
        return products.filter((p) => {
            const matchesCat = selectedCatFilter === "all" || p.category === selectedCatFilter;
            const matchesQuery = !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
            return matchesCat && matchesQuery;
        });
    }, [products, productSearch, selectedCatFilter]);

    const paginatedProducts = useMemo(() => {
        const start = (currentPage - 1) * rowsPerPage;
        return filteredProducts.slice(start, start + rowsPerPage);
    }, [filteredProducts, currentPage, rowsPerPage]);

    return (
        <div className="info_page_wrapper">
            <section className="info_hero_band">
                <div className="sp_container">
                    <nav className="info_breadcrumb" aria-label="Breadcrumb">
                        <Link to="/">Home</Link>
                        <FaChevronRight />
                        <span className="current">Sitemap</span>
                    </nav>
                    <motion.div
                        className="info_hero_copy"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, ease: EASE }}
                    >
                        <span className="info_kicker">
                            <FaSitemap /> Directory
                        </span>
                        <h1>Sitemap</h1>
                        <p>
                            View the sitemap for this website below, with links to each of the pages and
                            brief descriptions of what to find in each section.
                        </p>
                    </motion.div>
                </div>
            </section>

            <section className="info_body_section">
                <div className="sp_container info_stack">
                    {/* General */}
                    <motion.div
                        className="info_card"
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: false, amount: "some" }}
                        transition={{ duration: 0.45, ease: EASE }}
                    >
                        <div className="card_section_head">
                            <div className="head_left">
                                <span className="head_icon">
                                    <FaHome />
                                </span>
                                <div>
                                    <h2>General</h2>
                                    <small>Core storefront, search, support, and account pages</small>
                                </div>
                            </div>
                        </div>

                        <div className="sitemap_general_grid">
                            <Link to="/" className="general_tile">
                                <span className="tile_left">
                                    <FaHome /> Home page
                                </span>
                                <FaArrowRight className="arrow_ico" />
                            </Link>
                            <Link to="/all-products" className="general_tile">
                                <span className="tile_left">
                                    <FaSearch /> Search
                                </span>
                                <FaArrowRight className="arrow_ico" />
                            </Link>
                            <Link to="/contact-us" className="general_tile">
                                <span className="tile_left">
                                    <FaEnvelope /> Contact us
                                </span>
                                <FaArrowRight className="arrow_ico" />
                            </Link>
                            <Link to="/account/profile" className="general_tile">
                                <span className="tile_left">
                                    <FaUserCircle /> My account
                                </span>
                                <FaArrowRight className="arrow_ico" />
                            </Link>
                        </div>
                    </motion.div>

                    {/* Categories */}
                    <motion.div
                        className="info_card"
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: false, amount: "some" }}
                        transition={{ duration: 0.45, ease: EASE }}
                    >
                        <div className="card_section_head">
                            <div className="head_left">
                                <span className="head_icon">
                                    <FaThLarge />
                                </span>
                                <div>
                                    <h2>Categories</h2>
                                    <small>Browse all promotional product categories &amp; sub-categories</small>
                                </div>
                            </div>
                        </div>

                        <div className="sitemap_categories_grid">
                            {categories.map((cat) => (
                                <div key={cat.slug} className="cat_group_box">
                                    <h3>
                                        <Link to={`/${cat.slug}`}>{cat.name}</Link>
                                    </h3>
                                    <ul>
                                        {cat.subCategories.map((sub) => (
                                            <li key={sub.slug}>
                                                <Link to={`/${cat.slug}/${sub.slug}`}>{sub.name}</Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Manufacturers */}
                    <motion.div
                        className="info_card"
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: false, amount: "some" }}
                        transition={{ duration: 0.45, ease: EASE }}
                    >
                        <div className="card_section_head">
                            <div className="head_left">
                                <span className="head_icon">
                                    <FaIndustry />
                                </span>
                                <div>
                                    <h2>Manufacturers</h2>
                                    <small>Trusted Australian &amp; global promotional supply partners</small>
                                </div>
                            </div>
                        </div>

                        <div className="manufacturers_pills">
                            {manufacturers.map((brand) => (
                                <Link
                                    key={brand?.name}
                                    to={brand?.slug}
                                    className="mfg_pill"
                                >
                                    {brand?.name}
                                </Link>
                            ))}
                        </div>
                    </motion.div>

                    {/* Products (Compact Search + Filter + Pagination) */}
                    <motion.div
                        className="info_card"
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: false, amount: "some" }}
                        transition={{ duration: 0.45, ease: EASE }}
                    >
                        <div className="card_section_head">
                            <div className="head_left">
                                <span className="head_icon">
                                    <FaBoxOpen />
                                </span>
                                <div>
                                    <h2>Products</h2>
                                    <small>
                                        Showing {filteredProducts.length} promotional items — filter or paginate
                                        below
                                    </small>
                                </div>
                            </div>
                        </div>

                        <div className="sitemap_products_toolbar">
                            <div className="prod_search_box">
                                <FaSearch />
                                <input
                                    type="text"
                                    placeholder="Search products in sitemap..."
                                    value={productSearch}
                                    onChange={(e) => {
                                        setProductSearch(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                />
                            </div>

                            <div className="prod_cat_filter">
                                <CustomDropdown
                                    options={categoryFilterOptions}
                                    value={selectedCatFilter}
                                    fieldName="sitemapCategory"
                                    placeholder="Filter by Category"
                                    onSelect={(_, val) => {
                                        setSelectedCatFilter(val);
                                        setCurrentPage(1);
                                    }}
                                />
                            </div>
                        </div>

                        <div className="sitemap_products_grid">
                            {paginatedProducts.map((prod) => (
                                <Link key={prod.name} to={prod.path} className="sitemap_prod_link">
                                    <span className="prod_name" title={prod.name}>
                                        {prod.name}
                                    </span>
                                    <span className="prod_cat_tag">{prod.category}</span>
                                </Link>
                            ))}
                        </div>

                        <CustomPagination
                            totalRows={filteredProducts.length}
                            currentPage={currentPage}
                            rowsPerPage={rowsPerPage}
                            rowsPerPageOptions={[12, 24, 48, 96]}
                            minRowsToShow={12}
                            onPageChange={(page) => setCurrentPage(page)}
                            onRowsPerPageChange={(size) => {
                                setRowsPerPage(size);
                                setCurrentPage(1);
                            }}
                        />
                    </motion.div>
                </div>
            </section>
        </div>
    );
};