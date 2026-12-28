// src\components\pages\UserPanel\CategoryPage\index.jsx
import React, { useState, useEffect, useMemo } from "react";
import { Link, useParams, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "motion/react";
import {
    FaChevronRight,
    FaSearch,
    FaArrowRight,
    FaBoxOpen,
    FaSlidersH
} from "react-icons/fa";
import "./categoryPage.scss";
import CustomButton from "../../../CustomCompos/CustomButton";
import CustomDropdown from "../../../CustomCompos/CustomDropdown";
import CustomPagination from "../../../CustomCompos/CustomPagination";
import Loader from "../../../CustomCompos/Loader";
import NotFound from "../../../CustomCompos/NotFound";
import { apiToken } from "../../../../api/auth";
import { mapPromoProductToCard } from "../../../../utlis/promoProductMapper";
import {
    USE_STATIC_DATA,
    CATEGORY_DIRECTORY,
    STATIC_PRODUCTS,
    mapStaticProductToCard
} from "../../../../data/staticCatalog";

const EASE = [0.16, 1, 0.3, 1];

const SORT_OPTIONS = [
    { label: "Featured", value: "featured" },
    { label: "Price: Low to High", value: "price_asc" },
    { label: "Price: High to Low", value: "price_desc" },
    { label: "Name: A–Z", value: "name_asc" }
];

const formatSlugTitle = (slug = "") =>
    slug
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

export default function CategoryPage() {
    const { categorySlug = "all-products", subCategorySlug } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const [isLoading, setIsLoading] = useState(true);
    const [isNotFound, setIsNotFound] = useState(false);
    const [products, setProducts] = useState([]);
    const [totalRows, setTotalRows] = useState(0);

    const [searchTerm, setSearchTerm] = useState(searchParams.get("q") || "");
    const [debouncedSearch, setDebouncedSearch] = useState(searchParams.get("q") || "");
    const [sortBy, setSortBy] = useState("featured");
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(24);

    // Validate route slug against known categories & reject numeric-only slugs like /34
    const matchedDirectory = CATEGORY_DIRECTORY[categorySlug] || null;
    const isInvalidRouteImmediately = useMemo(() => {
        if (/^\d+$/.test(categorySlug)) return true;
        if (subCategorySlug && /^\d+$/.test(subCategorySlug)) return true;
        if (categorySlug === "all-products" && subCategorySlug) return true;

        if (USE_STATIC_DATA) {
            if (!matchedDirectory) return true;
            if (
                subCategorySlug &&
                matchedDirectory.subCategories.length > 0 &&
                !matchedDirectory.subCategories.some((s) => s.slug === subCategorySlug)
            ) {
                return true;
            }
        }
        return false;
    }, [categorySlug, subCategorySlug, matchedDirectory]);

    const categoryMeta = useMemo(() => {
        if (matchedDirectory) return matchedDirectory;
        const label = formatSlugTitle(categorySlug);
        return {
            title: label,
            description: `Browse our wholesale Australian ${label.toLowerCase()} promotional range.`,
            subCategories: []
        };
    }, [matchedDirectory, categorySlug]);

    // Sync query param ?q=
    useEffect(() => {
        const q = searchParams.get("q") || "";
        setSearchTerm(q);
        setDebouncedSearch(q);
        setCurrentPage(1);
    }, [searchParams]);

    // Debounce inline search input
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm.trim());
            setCurrentPage(1);
        }, 400);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    useEffect(() => {
        setCurrentPage(1);
    }, [categorySlug, subCategorySlug]);

    // Fetch products: STATIC ONLY when USE_STATIC_DATA = true, API ONLY when false
    useEffect(() => {
        let isMounted = true;
        const controller = new AbortController();

        const fetchProducts = async () => {
            if (isInvalidRouteImmediately) {
                if (isMounted) {
                    setIsNotFound(true);
                    setIsLoading(false);
                }
                return;
            }

            setIsNotFound(false);
            setIsLoading(true);

            // ==========================================
            // MODE 1: STATIC DATA ONLY (No API call)
            // ==========================================
            if (USE_STATIC_DATA) {
                let filtered = [...STATIC_PRODUCTS];

                if (categorySlug !== "all-products") {
                    filtered = filtered.filter((p) => p.categorySlug === categorySlug);
                }
                if (subCategorySlug) {
                    filtered = filtered.filter((p) => p.subCategorySlug === subCategorySlug);
                }
                if (debouncedSearch) {
                    const q = debouncedSearch.toLowerCase();
                    filtered = filtered.filter(
                        (p) =>
                            p.name.toLowerCase().includes(q) ||
                            p.sku.toLowerCase().includes(q) ||
                            p.subCategoryLabel.toLowerCase().includes(q)
                    );
                }

                const start = (currentPage - 1) * rowsPerPage;
                const paged = filtered
                    .slice(start, start + rowsPerPage)
                    .map(mapStaticProductToCard);

                if (isMounted) {
                    setProducts(paged);
                    setTotalRows(filtered.length);
                    setIsLoading(false);
                }
                return;
            }

            // ==========================================
            // MODE 2: API DATA ONLY
            // ==========================================
            try {
                const queryParams = {
                    page: currentPage,
                    items_per_page: rowsPerPage,
                    include_discontinued: false
                };

                const effectiveSearch =
                    debouncedSearch ||
                    (subCategorySlug
                        ? formatSlugTitle(subCategorySlug)
                        : categorySlug !== "all-products"
                            ? categoryMeta.title
                            : "");

                if (effectiveSearch) {
                    queryParams.search_term = effectiveSearch;
                }

                const response = await apiToken.get("products", {
                    params: queryParams,
                    signal: controller.signal
                });

                const resData = response?.data || {};
                const rawItems = Array.isArray(resData.data) ? resData.data : [];
                const mapped = rawItems
                    .filter((item) => item?.product?.name || item?.overview?.name)
                    .map(mapPromoProductToCard);

                if (isMounted) {
                    // Unknown category slug with 0 API matches -> show 404 NotFound
                    if (!matchedDirectory && !debouncedSearch && mapped.length === 0) {
                        setIsNotFound(true);
                        setProducts([]);
                        setTotalRows(0);
                        return;
                    }

                    setProducts(mapped);
                    setTotalRows(Number(resData.item_count ?? mapped.length));
                    if (
                        typeof resData.items_per_page === "number" &&
                        resData.items_per_page > 0 &&
                        resData.items_per_page !== rowsPerPage &&
                        mapped.length > rowsPerPage
                    ) {
                        setRowsPerPage(resData.items_per_page);
                    }
                }
            } catch (error) {
                if (error.name !== "CanceledError" && error.code !== "ERR_CANCELED") {
                    console.error(
                        "Products API Error:",
                        error.response?.status,
                        error.response?.data || error.message
                    );
                    if (isMounted) {
                        if (!matchedDirectory) {
                            setIsNotFound(true);
                        }
                        setProducts([]);
                        setTotalRows(0);
                    }
                }
            } finally {
                if (isMounted) setIsLoading(false);
            }
        };

        fetchProducts();
        return () => {
            isMounted = false;
            controller.abort();
        };
    }, [
        isInvalidRouteImmediately,
        matchedDirectory,
        categorySlug,
        subCategorySlug,
        categoryMeta.title,
        currentPage,
        rowsPerPage,
        debouncedSearch
    ]);

    // Client-side sort on the currently fetched page
    const sortedProducts = useMemo(() => {
        const list = [...products];
        if (sortBy === "price_asc") {
            list.sort((a, b) => (a.startingPrice ?? Infinity) - (b.startingPrice ?? Infinity));
        } else if (sortBy === "price_desc") {
            list.sort((a, b) => (b.startingPrice ?? -1) - (a.startingPrice ?? -1));
        } else if (sortBy === "name_asc") {
            list.sort((a, b) => a.name.localeCompare(b.name));
        }
        return list;
    }, [products, sortBy]);

    if (isInvalidRouteImmediately || isNotFound) {
        return <NotFound navigatePath="/" />;
    }

    const activeHeading = subCategorySlug
        ? formatSlugTitle(subCategorySlug)
        : categoryMeta.title;

    return (
        <div className="category_page_wrapper">
            <section className="category_header_band">
                <div className="sp_container">
                    <motion.nav
                        className="breadcrumb_nav"
                        aria-label="Breadcrumb"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, ease: EASE }}
                    >
                        <Link to="/">Home</Link>
                        <FaChevronRight />
                        {subCategorySlug ? (
                            <>
                                <Link to={`/${categorySlug}`}>{categoryMeta.title}</Link>
                                <FaChevronRight />
                                <span className="current">{formatSlugTitle(subCategorySlug)}</span>
                            </>
                        ) : (
                            <span className="current">{categoryMeta.title}</span>
                        )}
                    </motion.nav>

                    <motion.div
                        className="category_title_block"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, ease: EASE }}
                    >
                        <span className="minimal_label">Wholesale Range</span>
                        <h1>{activeHeading}</h1>
                        <p>{categoryMeta.description}</p>
                    </motion.div>

                    {categoryMeta.subCategories.length > 0 && (
                        <motion.div
                            className="subcategory_pill_bar"
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.55, delay: 0.08, ease: EASE }}
                        >
                            <button
                                type="button"
                                className={`sub_pill ${!subCategorySlug ? "active" : ""}`}
                                onClick={() => navigate(`/${categorySlug}`)}
                            >
                                All {categoryMeta.title}
                            </button>
                            {categoryMeta.subCategories.map((sub) => (
                                <button
                                    key={sub.slug}
                                    type="button"
                                    className={`sub_pill ${subCategorySlug === sub.slug ? "active" : ""}`}
                                    onClick={() => navigate(`/${categorySlug}/${sub.slug}`)}
                                >
                                    {sub.label}
                                </button>
                            ))}
                        </motion.div>
                    )}
                </div>
            </section>

            <section className="category_catalog_section">
                <div className="sp_container">
                    <div className="catalog_toolbar">
                        <div className="toolbar_left">
                            <span className="result_count">
                                <FaSlidersH />
                                Total <strong>{totalRows.toLocaleString()}</strong>{" "}
                                {totalRows === 1 ? "Product" : "Products"}
                            </span>
                        </div>

                        <div className="toolbar_right">
                            <div className="inline_search_box">
                                <FaSearch />
                                <input
                                    type="text"
                                    placeholder="Search by product name or SKU..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>

                            <div className="sort_dropdown_wrap">
                                <CustomDropdown
                                    options={SORT_OPTIONS}
                                    value={sortBy}
                                    fieldName="sortBy"
                                    placeholder="Sort By"
                                    onSelect={(_, val) => setSortBy(val)}
                                />
                            </div>
                        </div>
                    </div>

                    {isLoading ? (
                        <Loader text="Loading promotional catalog..." />
                    ) : sortedProducts.length > 0 ? (
                        <div className="products_grid">
                            {sortedProducts.map((product, idx) => (
                                <motion.article
                                    key={product.id}
                                    className="product_card"
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: false, amount: "some" }}
                                    transition={{ duration: 0.4, delay: (idx % 4) * 0.05, ease: EASE }}
                                >
                                    <Link
                                        to={`/${product.categorySlug}/${product.subCategorySlug}/${product.slug}`}
                                        state={{ rawProduct: product.raw }}
                                        className="product_media_link"
                                    >
                                        <span className="product_badge">{product.badge}</span>
                                        <div className="product_img_box">
                                            <img
                                                src={product.image}
                                                alt={product.imageAlt}
                                                loading="lazy"
                                            />
                                        </div>
                                    </Link>

                                    <div className="product_body">
                                        <div className="product_meta_top">
                                            <span className="subcat_tag">{product.subCategoryLabel}</span>
                                            <span className="sku_code">SKU: {product.sku}</span>
                                        </div>

                                        <Link
                                            to={`/${product.categorySlug}/${product.subCategorySlug}/${product.slug}`}
                                            state={{ rawProduct: product.raw }}
                                            className="product_title_link"
                                        >
                                            <h3>{product.name}</h3>
                                        </Link>

                                        {product.colors.length > 0 && (
                                            <div className="swatch_dots">
                                                {product.colors.map((hex, cIdx) => (
                                                    <span
                                                        key={`${product.id}-col-${cIdx}`}
                                                        className="swatch_dot"
                                                        style={{ backgroundColor: hex }}
                                                    />
                                                ))}
                                            </div>
                                        )}

                                        <div className="product_card_footer">
                                            <div className="price_block">
                                                <span className="from_label">
                                                    {product.startingPrice !== null ? "From" : "Pricing"}
                                                </span>
                                                <strong>
                                                    {product.startingPrice !== null
                                                        ? `$${product.startingPrice.toFixed(2)}`
                                                        : "POA"}
                                                </strong>
                                                <small>
                                                    Min. {product.moq}{" "}
                                                    {product.moq === 1 ? "pc" : "units"}
                                                </small>
                                            </div>

                                            <Link
                                                to={`/${product.categorySlug}/${product.subCategorySlug}/${product.slug}`}
                                                state={{ rawProduct: product.raw }}
                                                className="view_details_btn"
                                                aria-label={`View ${product.name}`}
                                            >
                                                <FaArrowRight />
                                            </Link>
                                        </div>
                                    </div>
                                </motion.article>
                            ))}
                        </div>
                    ) : (
                        <div className="empty_catalog_state">
                            <span className="empty_icon">
                                <FaBoxOpen />
                            </span>
                            <h3>No matching products found</h3>
                            <p>
                                Try clearing your search filter, explore another subcategory, or browse our
                                entire promotional range.
                            </p>
                            <CustomButton
                                btnTitle="View All Products"
                                btnStyle="btn_navy_filled"
                                btnSize="size_sm"
                                btnClick={() => {
                                    setSearchTerm("");
                                    setDebouncedSearch("");
                                    navigate("/all-products");
                                }}
                            />
                        </div>
                    )}

                    <div className="catalog_pagination_wrap">
                        <CustomPagination
                            totalRows={totalRows}
                            currentPage={currentPage}
                            rowsPerPage={rowsPerPage}
                            rowsPerPageOptions={[12, 24, 48, 100]}
                            minRowsToShow={1}
                            onPageChange={(page) => {
                                setCurrentPage(page);
                                window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            onRowsPerPageChange={(size) => {
                                setRowsPerPage(size);
                                setCurrentPage(1);
                                window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                        />
                    </div>
                </div>
            </section>
        </div>
    );
}