// src\components\Layout\UserLayout\Header\index.jsx
import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "react-toastify";
import {
    FaSearch,
    FaPhoneAlt,
    FaShoppingBag,
    FaUser,
    FaChevronDown,
    FaThLarge,
    FaBars,
    FaTimes,
    FaArrowRight,
    FaEnvelope,
    FaSignInAlt,
    FaUserPlus,
    FaUserCircle,
    FaBoxOpen,
    FaMapMarkerAlt,
    FaEdit,
    FaSignOutAlt
} from "react-icons/fa";
import CustomButton from "../../../CustomCompos/CustomButton";
import "./header.scss";

const getAuthUser = () => {
    try {
        const stored = JSON.parse(localStorage.getItem("tokenData"));
        return stored?.accessToken ? stored : null;
    } catch {
        return null;
    }
};
const getDesktopVisibleLimit = (width) => {
    if (width >= 1440) return 4;
    if (width >= 1380) return 5;
    if (width >= 1200) return 4;
    return 4;
};

export default function Header() {
    const navigate = useNavigate();
    const location = useLocation();
    const accountMenuRef = useRef(null);

    const [categories, setCategories] = useState([]);
    const [authUser, setAuthUser] = useState(() => getAuthUser());
    const [searchQuery, setSearchQuery] = useState("");
    const [activeDropdown, setActiveDropdown] = useState(null);
    const [accountMenuOpen, setAccountMenuOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [expandedMobileCat, setExpandedMobileCat] = useState(null);
    const [maxVisibleDesktopCats, setMaxVisibleDesktopCats] = useState(() =>
        typeof window !== "undefined" ? getDesktopVisibleLimit(window.innerWidth) : 6
    );

    const isLoggedIn = Boolean(authUser?.accessToken);

    // Single source of truth for locking html & body scroll when side drawer is open
    useEffect(() => {
        const html = document.documentElement;
        const body = document.body;

        if (mobileMenuOpen) {
            const scrollbarWidth = window.innerWidth - html.clientWidth;
            html.classList.add("sp_scroll_locked");
            body.classList.add("sp_scroll_locked");
            if (scrollbarWidth > 0) {
                body.style.paddingRight = `${scrollbarWidth}px`;
            }
        } else {
            html.classList.remove("sp_scroll_locked");
            body.classList.remove("sp_scroll_locked");
            body.style.paddingRight = "";
        }

        return () => {
            html.classList.remove("sp_scroll_locked");
            body.classList.remove("sp_scroll_locked");
            body.style.paddingRight = "";
        };
    }, [mobileMenuOpen]);

    // Update desktop visible category count & auto-close drawer above 1024px
    useEffect(() => {
        const handleResize = () => {
            setMaxVisibleDesktopCats(getDesktopVisibleLimit(window.innerWidth));
            if (window.innerWidth > 1024 && mobileMenuOpen) {
                setMobileMenuOpen(false);
            }
        };
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, [mobileMenuOpen]);

    useEffect(() => {
        const syncAuth = () => setAuthUser(getAuthUser());
        window.addEventListener("authChange", syncAuth);
        window.addEventListener("storage", syncAuth);
        return () => {
            window.removeEventListener("authChange", syncAuth);
            window.removeEventListener("storage", syncAuth);
        };
    }, []);

    useEffect(() => {
        setAccountMenuOpen(false);
        setActiveDropdown(null);
        setMobileMenuOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        // Replace with your GET API call: const { data } = await apiNoToken.get("/categories");
        const fetchHeaderCategories = async () => {
            const initialCategories = [
                {
                    id: "bags",
                    slug: "bags",
                    label: "Bags",
                    featured:
                        "Backpacks, totes, duffles, cooler bags & satchels custom printed with your logo.",
                    subCategories: [
                        { label: "Backpacks", slug: "backpacks" },
                        { label: "Tote Bags", slug: "tote-bags" },
                        { label: "Cooler Bags", slug: "cooler-bags" },
                        { label: "Duffle Bags", slug: "duffle-bags" },
                        { label: "Satchels", slug: "satchels" },
                        { label: "Eco Calico Bags", slug: "eco-calico-bags" }
                    ]
                },
                {
                    id: "clothing",
                    slug: "clothing",
                    label: "Clothing",
                    featured:
                        "Plain, screen printed & embroidered promotional apparel at wholesale rates.",
                    subCategories: [
                        { label: "Polo Shirts", slug: "polo-shirts" },
                        { label: "T-Shirts", slug: "t-shirts" },
                        { label: "Hoodies & Fleeces", slug: "hoodies-fleeces" },
                        { label: "Corporate Shirts", slug: "corporate-shirts" },
                        { label: "Workwear", slug: "workwear" },
                        { label: "Jackets", slug: "jackets" }
                    ]
                },
                {
                    id: "drinkware",
                    slug: "drinkware",
                    label: "Drinkware",
                    featured:
                        "Custom branded insulated bottles, reusable coffee cups & ceramic mugs.",
                    subCategories: [
                        { label: "Coffee Cups", slug: "coffee-cups" },
                        { label: "Insulated Bottles", slug: "insulated-bottles" },
                        { label: "Ceramic Mugs", slug: "ceramic-mugs" },
                        { label: "Glassware", slug: "glassware" },
                        { label: "Sports Bottles", slug: "sports-bottles" },
                        { label: "Stubby Holders", slug: "stubby-holders" }
                    ]
                },
                {
                    id: "exhibitions",
                    slug: "exhibitions-events",
                    label: "Exhibitions & Events",
                    featured:
                        "Complete trade show, conference & corporate event branding essentials.",
                    subCategories: [
                        { label: "Lanyards", slug: "lanyards" },
                        { label: "Pull-Up Banners", slug: "pull-up-banners" },
                        { label: "Tablecloths", slug: "tablecloths" },
                        { label: "Marquees & Flags", slug: "marquees-flags" },
                        { label: "Conference Folders", slug: "conference-folders" },
                        { label: "Wristbands", slug: "wristbands" }
                    ]
                },
                {
                    id: "fun",
                    slug: "fun-games",
                    label: "Fun & Games",
                    featured:
                        "Memorable promotional giveaways for launches, schools & fundraising.",
                    subCategories: [
                        { label: "Stress Balls", slug: "stress-balls" },
                        { label: "Plush Toys", slug: "plush-toys" },
                        { label: "Beach & Outdoor", slug: "beach-outdoor" },
                        { label: "Puzzles & Games", slug: "puzzles-games" },
                        { label: "Confectionery", slug: "confectionery" },
                        { label: "Novelty Items", slug: "novelty-items" }
                    ]
                },
                {
                    id: "headwear",
                    slug: "headwear",
                    label: "Headwear",
                    featured: "Embroidered caps, bucket hats, beanies & event visors.",
                    subCategories: [
                        { label: "Baseball Caps", slug: "baseball-caps" },
                        { label: "Bucket Hats", slug: "bucket-hats" },
                        { label: "Beanies", slug: "beanies" },
                        { label: "Trucker Caps", slug: "trucker-caps" },
                        { label: "Straw Hats", slug: "straw-hats" },
                        { label: "Visors", slug: "visors" }
                    ]
                },
                {
                    id: "more",
                    slug: "more-products",
                    label: "More",
                    featured: "Pens, tech gifts, umbrellas & custom manufactured merchandise.",
                    subCategories: [
                        { label: "Pens & Stationery", slug: "pens-stationery" },
                        { label: "Tech & Powerbanks", slug: "tech-powerbanks" },
                        { label: "Eco Range", slug: "eco-range" },
                        { label: "Keyrings", slug: "keyrings" },
                        { label: "Umbrellas", slug: "umbrellas" },
                        { label: "Gift Sets", slug: "gift-sets" }
                    ]
                }
            ];

            setCategories(initialCategories);
        };

        fetchHeaderCategories();
    }, []);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 20);
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        const handleOutsideClick = (e) => {
            if (accountMenuRef.current && !accountMenuRef.current.contains(e.target)) {
                setAccountMenuOpen(false);
            }
        };

        const handleEsc = (e) => {
            if (e.key === "Escape") {
                setSearchOpen(false);
                setMobileMenuOpen(false);
                setAccountMenuOpen(false);
                setActiveDropdown(null);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);
        window.addEventListener("keydown", handleEsc);
        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            window.removeEventListener("keydown", handleEsc);
        };
    }, []);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (!searchQuery.trim()) return;
        setSearchOpen(false);
        navigate(`/all-products?q=${encodeURIComponent(searchQuery.trim())}`);
    };

    const handleLogout = () => {
        localStorage.removeItem("tokenData");
        window.dispatchEvent(new Event("authChange"));
        setAccountMenuOpen(false);
        setMobileMenuOpen(false);
        toast.info("You have been logged out.");
        navigate("/login");
    };

    // Split categories dynamically so the desktop bar never overflows or overlaps
    const visibleDesktopCategories = categories.slice(0, maxVisibleDesktopCats);
    const hiddenDesktopCount = Math.max(0, categories.length - visibleDesktopCategories.length);

    const mobileDrawerPortal =
        typeof document !== "undefined"
            ? createPortal(
                <AnimatePresence>
                    {mobileMenuOpen && (
                        <>
                            <motion.div
                                className="sp_mobile_backdrop"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setMobileMenuOpen(false)}
                            />
                            <motion.aside
                                className="sp_mobile_drawer"
                                aria-label="Mobile navigation"
                                initial={{ x: "-100%" }}
                                animate={{ x: 0 }}
                                exit={{ x: "-100%" }}
                                transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                            >
                                <div className="drawer_head">
                                    <Link to="/" onClick={() => setMobileMenuOpen(false)}>
                                        <img
                                            src="/assets/images/logo.png"
                                            alt="Star Promotional Products"
                                            className="drawer_logo"
                                        />
                                    </Link>
                                    <button
                                        type="button"
                                        className="drawer_close_btn"
                                        onClick={() => setMobileMenuOpen(false)}
                                        aria-label="Close navigation"
                                    >
                                        <FaTimes />
                                    </button>
                                </div>

                                <div className="drawer_scroll">
                                    <span className="drawer_label">Categories</span>
                                    <div className="mobile_accordions">
                                        <Link
                                            to="/all-products"
                                            className="drawer_all_link"
                                            onClick={() => setMobileMenuOpen(false)}
                                        >
                                            <FaThLarge />
                                            <span>View All Products</span>
                                        </Link>

                                        {categories.map((cat) => {
                                            const isOpen = expandedMobileCat === cat.id;
                                            return (
                                                <div
                                                    key={cat.id}
                                                    className={`acc_item ${isOpen ? "open" : ""}`}
                                                >
                                                    <button
                                                        type="button"
                                                        className="acc_head"
                                                        onClick={() =>
                                                            setExpandedMobileCat(
                                                                isOpen ? null : cat.id
                                                            )
                                                        }
                                                    >
                                                        <span>{cat.label}</span>
                                                        <FaChevronDown className="acc_chev" />
                                                    </button>
                                                    <AnimatePresence initial={false}>
                                                        {isOpen && (
                                                            <motion.ul
                                                                className="acc_list"
                                                                initial={{ height: 0, opacity: 0 }}
                                                                animate={{
                                                                    height: "auto",
                                                                    opacity: 1
                                                                }}
                                                                exit={{ height: 0, opacity: 0 }}
                                                                transition={{ duration: 0.22 }}
                                                            >
                                                                <li>
                                                                    <Link
                                                                        to={`/${cat.slug}`}
                                                                        onClick={() =>
                                                                            setMobileMenuOpen(false)
                                                                        }
                                                                    >
                                                                        All {cat.label}
                                                                    </Link>
                                                                </li>
                                                                {cat.subCategories.map((sub) => (
                                                                    <li key={sub.slug}>
                                                                        <Link
                                                                            to={`/${cat.slug}/${sub.slug}`}
                                                                            onClick={() =>
                                                                                setMobileMenuOpen(
                                                                                    false
                                                                                )
                                                                            }
                                                                        >
                                                                            {sub.label}
                                                                        </Link>
                                                                    </li>
                                                                ))}
                                                            </motion.ul>
                                                        )}
                                                    </AnimatePresence>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Logged-in Account Links inside Drawer */}
                                    {isLoggedIn && (
                                        <div className="drawer_account_block">
                                            <span className="drawer_label">My Account</span>
                                            <div className="drawer_account_links">
                                                <Link
                                                    to="/account/profile"
                                                    onClick={() => setMobileMenuOpen(false)}
                                                >
                                                    <FaUserCircle /> Profile
                                                </Link>
                                                <Link
                                                    to="/account/orders"
                                                    onClick={() => setMobileMenuOpen(false)}
                                                >
                                                    <FaBoxOpen /> Order History
                                                </Link>
                                                <Link
                                                    to="/cart"
                                                    onClick={() => setMobileMenuOpen(false)}
                                                >
                                                    <FaShoppingBag /> Shopping Cart
                                                </Link>
                                                <Link
                                                    to="/account/addresses"
                                                    onClick={() => setMobileMenuOpen(false)}
                                                >
                                                    <FaMapMarkerAlt /> Saved Addresses
                                                </Link>
                                                <Link
                                                    to="/account/update-address"
                                                    onClick={() => setMobileMenuOpen(false)}
                                                >
                                                    <FaEdit /> Update Address
                                                </Link>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="drawer_foot">
                                    <a href="tel:1300853435" className="drawer_call_chip">
                                        <FaPhoneAlt /> 1300 853 435 — Support
                                    </a>

                                    {isLoggedIn ? (
                                        <CustomButton
                                            btnTitle="Logout"
                                            btnStyle="btn_danger_soft"
                                            btnSize="size_sm"
                                            icon={<FaSignOutAlt />}
                                            className="btn_w_100"
                                            btnClick={handleLogout}
                                        />
                                    ) : (
                                        <div className="drawer_auth_row">
                                            <CustomButton
                                                btnTitle="Login"
                                                btnStyle="btn_navy_outline"
                                                btnSize="size_sm"
                                                className="btn_w_100"
                                                btnClick={() => {
                                                    setMobileMenuOpen(false);
                                                    navigate("/login");
                                                }}
                                            />
                                            <CustomButton
                                                btnTitle="Register"
                                                btnStyle="btn_navy_filled"
                                                btnSize="size_sm"
                                                className="btn_w_100"
                                                btnClick={() => {
                                                    setMobileMenuOpen(false);
                                                    navigate("/register");
                                                }}
                                            />
                                        </div>
                                    )}
                                </div>
                            </motion.aside>
                        </>
                    )}
                </AnimatePresence>,
                document.body
            )
            : null;

    return (
        <>
            <header
                className={`sp_minimal_header ${isScrolled ? "is_scrolled" : ""}`}
                onMouseLeave={() => setActiveDropdown(null)}
            >
                {/* Slim Announcement Utility Strip */}
                <div className="header_micro_bar">
                    <div className="sp_container micro_inner">
                        <span className="micro_tagline">
                            Wholesale Plain, Customised &amp; Branded Promotional Products Across Australia
                        </span>
                        <div className="micro_contacts">
                            <a href="tel:1300853435">
                                <FaPhoneAlt /> 1300 853 435 <em>(Support)</em>
                            </a>
                            <span className="divider">|</span>
                            <a
                                href="mailto:sales@starpromotions.com.au"
                                className="micro_email_link"
                                aria-label="Email sales@starpromotions.com.au"
                            >
                                <FaEnvelope />
                                <span className="email_full">sales@starpromotions.com.au</span>
                                <span className="email_short">Email us</span>
                            </a>
                        </div>
                    </div>
                </div>

                {/* Single-Row Main Bar */}
                <div className="header_main_bar">
                    <div className="sp_container main_bar_inner">
                        <div className="header_left">
                            <button
                                type="button"
                                className="icon_action_btn mobile_burger"
                                onClick={() => setMobileMenuOpen(true)}
                                aria-label="Open menu"
                            >
                                <FaBars />
                            </button>

                            <Link to="/" className="header_logo">
                                <img
                                    src="/assets/images/logo.png"
                                    alt="Star Promotional Products"
                                    className="logo_img"
                                />
                            </Link>
                        </div>

                        {/* Desktop Category Navigation (Dynamic Overflow-Safe) */}
                        <nav className="desktop_nav" aria-label="Primary Categories">
                            <button
                                type="button"
                                className={`all_products_pill ${activeDropdown === "all" ? "active" : ""}`}
                                onMouseEnter={() => setActiveDropdown("all")}
                                onClick={() =>
                                    setActiveDropdown((prev) => (prev === "all" ? null : "all"))
                                }
                                aria-expanded={activeDropdown === "all"}
                            >
                                <FaThLarge />
                                <span>All Products</span>
                                <FaChevronDown className="chev" />
                            </button>

                            <ul className="nav_links_list">
                                {visibleDesktopCategories.map((cat) => (
                                    <li
                                        key={cat.id}
                                        className={`nav_item ${activeDropdown === cat.id ? "active" : ""}`}
                                        onMouseEnter={() => setActiveDropdown(cat.id)}
                                    >
                                        <button
                                            type="button"
                                            className="nav_trigger"
                                            onClick={() => {
                                                setActiveDropdown(null);
                                                navigate(`/${cat.slug}`);
                                            }}
                                        >
                                            <span>{cat.label}</span>
                                            <FaChevronDown className="chev" />
                                        </button>
                                    </li>
                                ))}

                                {hiddenDesktopCount > 0 && (
                                    <li
                                        className={`nav_item nav_more_item ${activeDropdown === "all" ? "active" : ""
                                            }`}
                                        onMouseEnter={() => setActiveDropdown("all")}
                                    >
                                        <button
                                            type="button"
                                            className="nav_trigger"
                                            onClick={() =>
                                                setActiveDropdown((prev) =>
                                                    prev === "all" ? null : "all"
                                                )
                                            }
                                        >
                                            <span>+{hiddenDesktopCount} More</span>
                                            <FaChevronDown className="chev" />
                                        </button>
                                    </li>
                                )}
                            </ul>
                        </nav>

                        {/* Right Utility Actions */}
                        <div className="header_right">
                            <button
                                type="button"
                                className={`icon_action_btn ${searchOpen ? "active" : ""}`}
                                onClick={() => {
                                    setActiveDropdown(null);
                                    setAccountMenuOpen(false);
                                    setSearchOpen((prev) => !prev);
                                }}
                                aria-label="Open store search"
                            >
                                <FaSearch />
                            </button>

                            <Link to="/cart" className="icon_action_btn cart_btn" aria-label="My Cart">
                                <FaShoppingBag />
                                <span className="cart_count">30</span>
                            </Link>

                            {/* Auth-Aware My Account Dropdown */}
                            <div
                                className="account_dropdown_wrap"
                                ref={accountMenuRef}
                                onMouseEnter={() => setActiveDropdown(null)}
                            >
                                <button
                                    type="button"
                                    className={`account_pill ${accountMenuOpen ? "active" : ""}`}
                                    onClick={() => setAccountMenuOpen((prev) => !prev)}
                                    aria-expanded={accountMenuOpen}
                                    aria-haspopup="menu"
                                    aria-label="My Account menu"
                                >
                                    <FaUser />
                                    <span>
                                        {isLoggedIn
                                            ? authUser?.firstName || "My Account"
                                            : "My Account"}
                                    </span>
                                    <FaChevronDown
                                        className={`acc_dd_chev ${accountMenuOpen ? "rotated" : ""}`}
                                    />
                                </button>

                                <AnimatePresence>
                                    {accountMenuOpen && (
                                        <motion.div
                                            className="account_dropdown_menu"
                                            role="menu"
                                            initial={{ opacity: 0, y: 8, scale: 0.97 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 6, scale: 0.97 }}
                                            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                                        >
                                            {isLoggedIn ? (
                                                <>
                                                    <div className="dd_user_header">
                                                        <strong>
                                                            {authUser?.firstName
                                                                ? `${authUser.firstName} ${authUser.lastName || ""}`.trim()
                                                                : "Customer Account"}
                                                        </strong>
                                                        <span>{authUser?.email || "Signed in"}</span>
                                                    </div>

                                                    <div className="dd_links_group">
                                                        <Link
                                                            to="/account/profile"
                                                            className="dd_item"
                                                            onClick={() => setAccountMenuOpen(false)}
                                                        >
                                                            <FaUserCircle />
                                                            <span>Profile</span>
                                                        </Link>
                                                        <Link
                                                            to="/account/orders"
                                                            className="dd_item"
                                                            onClick={() => setAccountMenuOpen(false)}
                                                        >
                                                            <FaBoxOpen />
                                                            <span>Order History</span>
                                                        </Link>
                                                        <Link
                                                            to="/cart"
                                                            className="dd_item"
                                                            onClick={() => setAccountMenuOpen(false)}
                                                        >
                                                            <FaShoppingBag />
                                                            <span>Shopping Cart</span>
                                                        </Link>
                                                        <Link
                                                            to="/account/addresses"
                                                            className="dd_item"
                                                            onClick={() => setAccountMenuOpen(false)}
                                                        >
                                                            <FaMapMarkerAlt />
                                                            <span>Saved Addresses</span>
                                                        </Link>
                                                        <Link
                                                            to="/account/update-address"
                                                            className="dd_item"
                                                            onClick={() => setAccountMenuOpen(false)}
                                                        >
                                                            <FaEdit />
                                                            <span>Update Address</span>
                                                        </Link>
                                                    </div>

                                                    <div className="dd_footer_action">
                                                        <button
                                                            type="button"
                                                            className="dd_logout_btn"
                                                            onClick={handleLogout}
                                                        >
                                                            <FaSignOutAlt />
                                                            <span>Logout</span>
                                                        </button>
                                                    </div>
                                                </>
                                            ) : (
                                                <div className="dd_links_group">
                                                    <div className="dd_guest_hint">
                                                        Welcome to Star Promotions
                                                    </div>
                                                    <Link
                                                        to="/login"
                                                        className="dd_item"
                                                        onClick={() => setAccountMenuOpen(false)}
                                                    >
                                                        <FaSignInAlt />
                                                        <span>Login</span>
                                                    </Link>
                                                    <Link
                                                        to="/register"
                                                        className="dd_item"
                                                        onClick={() => setAccountMenuOpen(false)}
                                                    >
                                                        <FaUserPlus />
                                                        <span>Register</span>
                                                    </Link>
                                                </div>
                                            )}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Expandable Search Popup with Built-in Close Icon */}
                <AnimatePresence>
                    {searchOpen && (
                        <motion.div
                            className="header_search_drawer"
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                        >
                            <div className="sp_container search_drawer_inner">
                                <form className="search_drawer_form" onSubmit={handleSearchSubmit}>
                                    <div className="search_input_row">
                                        <FaSearch className="form_icon" />
                                        <input
                                            type="text"
                                            placeholder="Search bags, polo shirts, drinkware..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            autoFocus
                                        />
                                    </div>
                                    <CustomButton
                                        btnType="submit"
                                        btnTitle="Search"
                                        btnStyle="btn_navy_filled"
                                        btnSize="size_sm"
                                        className="search_drawer_submit"
                                    />
                                </form>

                                <button
                                    type="button"
                                    className="search_popup_close_btn"
                                    onClick={() => setSearchOpen(false)}
                                    aria-label="Close search popup"
                                >
                                    <FaTimes />
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Hover & Click Mega-Menu Panel (Scales Automatically with Any Number of Categories) */}
                <AnimatePresence>
                    {activeDropdown && (
                        <motion.div
                            className="mega_menu_panel"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 8 }}
                            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        >
                            <div className="sp_container">
                                {activeDropdown === "all" ? (
                                    <div className="mega_all_wrapper">
                                        <div className="mega_all_top_bar">
                                            <div className="mega_all_heading">
                                                <h4>All Product Categories</h4>
                                                <span>{categories.length} Categories Available</span>
                                            </div>
                                            <div className="mega_all_actions">
                                                <Link
                                                    to="/all-products"
                                                    className="view_all_catalog_link"
                                                    onClick={() => setActiveDropdown(null)}
                                                >
                                                    <span>View All Products</span>
                                                    <FaArrowRight />
                                                </Link>
                                                <button
                                                    type="button"
                                                    className="mega_close_btn"
                                                    onClick={() => setActiveDropdown(null)}
                                                    aria-label="Close all products menu"
                                                >
                                                    <FaTimes />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="mega_all_grid">
                                            {categories.map((cat) => (
                                                <div key={cat.id} className="mega_col">
                                                    <h5>
                                                        <Link
                                                            to={`/${cat.slug}`}
                                                            onClick={() => setActiveDropdown(null)}
                                                        >
                                                            {cat.label}
                                                        </Link>
                                                    </h5>
                                                    <ul>
                                                        {cat.subCategories.slice(0, 6).map((sub) => (
                                                            <li key={sub.slug}>
                                                                <Link
                                                                    to={`/${cat.slug}/${sub.slug}`}
                                                                    onClick={() =>
                                                                        setActiveDropdown(null)
                                                                    }
                                                                >
                                                                    {sub.label}
                                                                </Link>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ) : (
                                    (() => {
                                        const current = categories.find(
                                            (c) => c.id === activeDropdown
                                        );
                                        if (!current) return null;
                                        return (
                                            <div className="mega_single_grid">
                                                <div className="mega_links_col">
                                                    <span className="mega_kicker">
                                                        Explore {current.label}
                                                    </span>
                                                    <div className="mega_items_grid">
                                                        {current.subCategories.map((sub) => (
                                                            <Link
                                                                key={sub.slug}
                                                                to={`/${current.slug}/${sub.slug}`}
                                                                className="mega_item_link"
                                                                onClick={() =>
                                                                    setActiveDropdown(null)
                                                                }
                                                            >
                                                                <span>{sub.label}</span>
                                                                <FaArrowRight className="arrow" />
                                                            </Link>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="mega_feature_box">
                                                    <span className="feature_tag">
                                                        Wholesale Ready
                                                    </span>
                                                    <h4>{current.label} Range</h4>
                                                    <p>{current.featured}</p>
                                                    <CustomButton
                                                        btnTitle={`View All ${current.label}`}
                                                        btnStyle="btn_navy_filled"
                                                        btnSize="size_sm"
                                                        icon={<FaArrowRight />}
                                                        iconPosition="right"
                                                        btnClick={() => {
                                                            setActiveDropdown(null);
                                                            navigate(`/${current.slug}`);
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })()
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </header>

            {mobileDrawerPortal}
        </>
    );
};