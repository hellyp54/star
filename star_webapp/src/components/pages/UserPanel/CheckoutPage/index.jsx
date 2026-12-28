// src\components\pages\UserPanel\CheckoutPage\index.jsx
import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "react-toastify";
import {
    FaChevronRight,
    FaMapMarkerAlt,
    FaPlus,
    FaTruck,
    FaCreditCard,
    FaUniversity,
    FaFileInvoiceDollar,
    FaLock,
    FaCheckCircle,
    FaExclamationCircle,
    FaShieldAlt,
    FaTag,
    FaTimes,
    FaEdit,
    FaBoxOpen
} from "react-icons/fa";
import CustomButton from "../../../CustomCompos/CustomButton";
import CustomDropdown from "../../../CustomCompos/CustomDropdown";
import CustomModal from "../../../CustomCompos/CustomModal";
import Loader from "../../../CustomCompos/Loader";
import "./checkoutPage.scss";

const EASE = [0.16, 1, 0.3, 1];
const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

const AU_STATE_OPTIONS = [
    { label: "New South Wales (NSW)", value: "NSW" },
    { label: "Victoria (VIC)", value: "VIC" },
    { label: "Queensland (QLD)", value: "QLD" },
    { label: "South Australia (SA)", value: "SA" },
    { label: "Western Australia (WA)", value: "WA" },
    { label: "Australian Capital Territory (ACT)", value: "ACT" },
    { label: "Tasmania (TAS)", value: "TAS" },
    { label: "Northern Territory (NT)", value: "NT" }
];

const SHIPPING_METHODS = [
    {
        id: "standard",
        title: "Standard Australia-Wide Courier",
        eta: "3–5 Business Days",
        price: 25.0
    },
    {
        id: "express",
        title: "Express Priority Air Freight",
        eta: "1–2 Business Days",
        price: 45.0
    },
    {
        id: "pickup",
        title: "Warehouse Pickup (Sydney Hub)",
        eta: "Ready in 24–48 hrs",
        price: 0.0
    }
];

const PAYMENT_METHODS = [
    {
        id: "card",
        label: "Credit / Debit Card",
        sub: "Visa, Mastercard, AMEX",
        icon: <FaCreditCard />
    },
    {
        id: "eft",
        label: "Bank Transfer (EFT)",
        sub: "Tax invoice emailed immediately",
        icon: <FaUniversity />
    },
    {
        id: "po",
        label: "Purchase Order (30-Day Account)",
        sub: "Approved Government & Corporate",
        icon: <FaFileInvoiceDollar />
    }
];

const formatCurrency = (val) =>
    Number(val || 0).toLocaleString("en-AU", {
        style: "currency",
        currency: "AUD",
        minimumFractionDigits: 2
    });

const getStoredUser = () => {
    try {
        const parsed = JSON.parse(localStorage.getItem("tokenData"));
        return parsed?.accessToken ? parsed : null;
    } catch {
        return null;
    }
};

export default function CheckoutPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const cartRouteState = location.state || {};

    const [isLoading, setIsLoading] = useState(true);
    const [isPlacingOrder, setIsPlacingOrder] = useState(false);
    const [placedOrder, setPlacedOrder] = useState(null);

    // API-ready Checkout State
    const [authUser] = useState(() => getStoredUser());
    const [cartItems, setCartItems] = useState([]);
    const [savedAddresses, setSavedAddresses] = useState([]);
    const [selectedAddressId, setSelectedAddressId] = useState("new");

    // Delivery, Billing & Payment Selections
    const [billingSameAsShipping, setBillingSameAsShipping] = useState(true);
    const [shippingMethodId, setShippingMethodId] = useState("standard");
    const [paymentMethod, setPaymentMethod] = useState("card");

    // Coupon & Terms State
    const [couponInput, setCouponInput] = useState("");
    const [appliedCoupon, setAppliedCoupon] = useState(cartRouteState.appliedCoupon || null);
    const [taxRate] = useState(cartRouteState.taxRate ?? 0);
    const [agreedTerms, setAgreedTerms] = useState(false);
    const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);

    const {
        register,
        handleSubmit,
        control,
        reset,
        formState: { errors }
    } = useForm({
        mode: "onTouched",
        defaultValues: {
            email: authUser?.email || "",
            phone: "",
            firstName: authUser?.firstName || "",
            lastName: authUser?.lastName || "",
            company: "",
            street: "",
            suburb: "",
            state: "NSW",
            postcode: "",
            saveAddress: true,
            billingCompany: "",
            billingStreet: "",
            billingSuburb: "",
            billingState: "NSW",
            billingPostcode: "",
            cardName: "",
            cardNumber: "",
            cardExpiry: "",
            cardCvc: "",
            poNumber: "",
            orderNotes: ""
        }
    });

    useEffect(() => {
        let isMounted = true;

        const initCheckout = async () => {
            setIsLoading(true);
            try {
                /**
                 * REPLACE WITH YOUR GET API CALLS:
                 * const [cartRes, addrRes] = await Promise.all([
                 *   apiNoToken.get("/cart"),
                 *   authUser ? apiToken.get("/user/addresses") : Promise.resolve({ data: { addresses: [] } })
                 * ]);
                 */
                const initialItems =
                    Array.isArray(cartRouteState.cartItems) && cartRouteState.cartItems.length > 0
                        ? cartRouteState.cartItems
                        : [
                              {
                                  id: "cart-item-1",
                                  sku: "X1003W",
                                  name: "Basis Womens Hoodie",
                                  image:
                                      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=600&q=85",
                                  colour: "Ecru",
                                  size: "XS",
                                  decoration: "No Decoration",
                                  unitPrice: 33.41,
                                  quantity: 30
                              }
                          ];

                const initialSavedAddresses = authUser
                    ? [
                          {
                              id: "addr-1",
                              label: "Sydney Head Office",
                              type: "Shipping",
                              firstName: authUser?.firstName || "Sarah",
                              lastName: authUser?.lastName || "Mitchell",
                              company: "Acme Corporate Events Pty Ltd",
                              phone: "0412 885 320",
                              street: "Level 4, 120 Pitt Street",
                              suburb: "Sydney",
                              state: "NSW",
                              postcode: "2000",
                              isDefault: true
                          },
                          {
                              id: "addr-2",
                              label: "Melbourne Warehouse",
                              type: "Shipping",
                              firstName: authUser?.firstName || "Sarah",
                              lastName: authUser?.lastName || "Mitchell",
                              company: "Acme Corporate Events Pty Ltd",
                              phone: "03 9012 4410",
                              street: "Unit 8, 45 Industrial Avenue",
                              suburb: "Port Melbourne",
                              state: "VIC",
                              postcode: "3207",
                              isDefault: false
                          }
                      ]
                    : [];

                if (isMounted) {
                    setCartItems(initialItems);
                    setSavedAddresses(initialSavedAddresses);

                    const defaultAddr =
                        initialSavedAddresses.find((a) => a.isDefault) || initialSavedAddresses[0];
                    if (defaultAddr) {
                        setSelectedAddressId(defaultAddr.id);
                        reset((prev) => ({
                            ...prev,
                            email: authUser?.email || prev.email,
                            phone: defaultAddr.phone
                        }));
                    } else {
                        setSelectedAddressId("new");
                    }
                }
            } finally {
                if (isMounted) setIsLoading(false);
            }
        };

        initCheckout();
        return () => {
            isMounted = false;
        };
    }, [authUser, cartRouteState.cartItems, reset]);

    // Calculations
    const totalUnits = useMemo(
        () => cartItems.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
        [cartItems]
    );

    const subTotal = useMemo(
        () =>
            cartItems.reduce(
                (sum, item) => sum + Number(item.unitPrice || 0) * Number(item.quantity || 0),
                0
            ),
        [cartItems]
    );

    const discountAmount = useMemo(() => {
        if (!appliedCoupon || subTotal <= 0) return 0;
        if (appliedCoupon.type === "percent") return (subTotal * appliedCoupon.value) / 100;
        return Math.min(appliedCoupon.value, subTotal);
    }, [appliedCoupon, subTotal]);

    const activeShippingMethod =
        SHIPPING_METHODS.find((m) => m.id === shippingMethodId) || SHIPPING_METHODS[0];
    const shippingCost = cartItems.length > 0 ? activeShippingMethod.price : 0;
    const taxAmount = Math.max(0, subTotal - discountAmount + shippingCost) * taxRate;
    const grandTotal = Math.max(0, subTotal - discountAmount + shippingCost + taxAmount);

    const handleApplyCoupon = (e) => {
        e.preventDefault();
        const code = couponInput.trim().toUpperCase();
        if (!code) return;

        if (code === "STAR10") {
            setAppliedCoupon({ code, type: "percent", value: 10, label: "10% Off Wholesale Order" });
            toast.success("Coupon STAR10 applied!");
        } else if (code === "SAVE50") {
            setAppliedCoupon({ code, type: "flat", value: 50, label: "$50.00 Off" });
            toast.success("Coupon SAVE50 applied!");
        } else {
            toast.error("Invalid coupon code. Try STAR10 or SAVE50.");
        }
    };

    const onCheckoutSubmit = async (formData) => {
        if (!agreedTerms) {
            toast.warning("Please agree to the Terms of Service to place your order.");
            return;
        }

        const chosenSaved = savedAddresses.find((a) => a.id === selectedAddressId);
        const shippingAddress =
            selectedAddressId !== "new" && chosenSaved
                ? chosenSaved
                : {
                      firstName: formData.firstName.trim(),
                      lastName: formData.lastName.trim(),
                      company: formData.company.trim(),
                      phone: formData.phone.trim(),
                      street: formData.street.trim(),
                      suburb: formData.suburb.trim(),
                      state: formData.state,
                      postcode: formData.postcode.trim()
                  };

        setIsPlacingOrder(true);
        try {
            const orderPayload = {
                contactEmail: formData.email.trim(),
                contactPhone: formData.phone.trim(),
                shippingAddress,
                billingSameAsShipping,
                shippingMethod: activeShippingMethod,
                paymentMethod,
                poNumber: paymentMethod === "po" ? formData.poNumber.trim() : null,
                orderNotes: formData.orderNotes.trim(),
                items: cartItems,
                totals: { subTotal, discountAmount, shippingCost, taxAmount, grandTotal }
            };

            /**
             * REPLACE WITH YOUR POST ORDER API CALL:
             * const { data } = await apiNoToken.post("/orders", orderPayload);
             */
            console.log("Checkout Order Payload:", orderPayload);

            const generatedOrderId = `SP-${new Date().getFullYear()}-${Math.floor(
                1000 + Math.random() * 9000
            )}`;

            setPlacedOrder({
                id: generatedOrderId,
                email: orderPayload.contactEmail,
                shippingAddress,
                shippingMethod: activeShippingMethod.title,
                paymentLabel:
                    PAYMENT_METHODS.find((p) => p.id === paymentMethod)?.label || paymentMethod,
                totalUnits,
                grandTotal
            });
            toast.success(`Order #${generatedOrderId} placed successfully!`);
            window.scrollTo({ top: 0, behavior: "smooth" });
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to place order. Please try again.");
        } finally {
            setIsPlacingOrder(false);
        }
    };

    if (isLoading) {
        return <Loader text="Preparing secure checkout..." />;
    }

    // Order Confirmation View
    if (placedOrder) {
        return (
            <div className="checkout_page_wrapper">
                <section className="checkout_confirm_section">
                    <div className="sp_container">
                        <motion.div
                            className="order_confirmed_card"
                            initial={{ opacity: 0, scale: 0.96, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            transition={{ duration: 0.45, ease: EASE }}
                        >
                            <span className="confirm_badge_icon">
                                <FaCheckCircle />
                            </span>
                            <span className="confirm_kicker">Order Confirmed</span>
                            <h1>Thank You for Your Order!</h1>
                            <p className="confirm_sub">
                                Order <strong>#{placedOrder.id}</strong> has been received. A confirmation
                                email and wholesale tax invoice have been sent to{" "}
                                <strong>{placedOrder.email}</strong>.
                            </p>

                            <div className="confirm_summary_grid">
                                <div>
                                    <span>Order Number</span>
                                    <strong>#{placedOrder.id}</strong>
                                </div>
                                <div>
                                    <span>Total Units</span>
                                    <strong>{placedOrder.totalUnits} pcs</strong>
                                </div>
                                <div>
                                    <span>Shipping Method</span>
                                    <strong>{placedOrder.shippingMethod}</strong>
                                </div>
                                <div>
                                    <span>Payment Method</span>
                                    <strong>{placedOrder.paymentLabel}</strong>
                                </div>
                                <div className="full_row">
                                    <span>Delivery Address</span>
                                    <strong>
                                        {placedOrder.shippingAddress.firstName}{" "}
                                        {placedOrder.shippingAddress.lastName},{" "}
                                        {placedOrder.shippingAddress.street},{" "}
                                        {placedOrder.shippingAddress.suburb}{" "}
                                        {placedOrder.shippingAddress.state}{" "}
                                        {placedOrder.shippingAddress.postcode}
                                    </strong>
                                </div>
                                <div className="full_row total_highlight">
                                    <span>Order Total</span>
                                    <strong>{formatCurrency(placedOrder.grandTotal)}</strong>
                                </div>
                            </div>

                            <div className="confirm_actions">
                                {authUser && (
                                    <CustomButton
                                        btnTitle="View Order History"
                                        btnStyle="btn_navy_filled"
                                        btnSize="size_md"
                                        icon={<FaBoxOpen />}
                                        btnClick={() => navigate("/account/orders")}
                                        className="btn_mobile_full"
                                    />
                                )}
                                <CustomButton
                                    btnTitle="Continue Shopping"
                                    btnStyle={authUser ? "btn_white_outline" : "btn_navy_filled"}
                                    btnSize="size_md"
                                    btnClick={() => navigate("/all-products")}
                                    className="btn_mobile_full"
                                />
                            </div>
                        </motion.div>
                    </div>
                </section>
            </div>
        );
    }

    return (
        <div className="checkout_page_wrapper">
            {/* Header Band */}
            <section className="checkout_header_band">
                <div className="sp_container">
                    <nav className="checkout_breadcrumb" aria-label="Breadcrumb">
                        <Link to="/">Home</Link>
                        <FaChevronRight />
                        <Link to="/cart">Shopping Cart</Link>
                        <FaChevronRight />
                        <span className="current">Checkout</span>
                    </nav>

                    <div className="checkout_title_row">
                        <div>
                            <span className="checkout_kicker">Secure Checkout</span>
                            <h1>Complete Your Order</h1>
                        </div>
                        {!authUser && (
                            <p className="guest_login_prompt">
                                Returning customer?{" "}
                                <Link to="/login" state={{ from: "/checkout" }}>
                                    Sign in to load saved addresses
                                </Link>
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* 2-Column Checkout Form + Sticky Order Summary */}
            <section className="checkout_body_section">
                <div className="sp_container">
                    <form
                        id="checkoutMainForm"
                        className="checkout_layout_grid"
                        onSubmit={handleSubmit(onCheckoutSubmit)}
                        noValidate
                    >
                        {/* LEFT COLUMN: Multi-Step Checkout Sections */}
                        <div className="checkout_left_col">
                            {/* STEP 01: Contact & Delivery Address */}
                            <motion.div
                                className="checkout_step_card"
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: false, amount: "some" }}
                                transition={{ duration: 0.45, ease: EASE }}
                            >
                                <div className="step_head">
                                    <span className="step_num">01</span>
                                    <div>
                                        <h2>Contact &amp; Delivery Address</h2>
                                        <small>Choose a saved address or enter a new Australian address</small>
                                    </div>
                                </div>

                                {/* Contact Email & Phone */}
                                <div className="fields_two_col contact_row">
                                    <div className={`form_field ${errors.email ? "has_error" : ""}`}>
                                        <label htmlFor="chkEmail">
                                            Email Address <span className="req">*</span>
                                        </label>
                                        <input
                                            id="chkEmail"
                                            type="email"
                                            placeholder="you@company.com.au"
                                            {...register("email", {
                                                required: "Email address is required.",
                                                pattern: {
                                                    value: EMAIL_PATTERN,
                                                    message: "Enter a valid email address."
                                                }
                                            })}
                                        />
                                        {errors.email && (
                                            <span className="err_msg">
                                                <FaExclamationCircle /> {errors.email.message}
                                            </span>
                                        )}
                                    </div>

                                    <div className={`form_field ${errors.phone ? "has_error" : ""}`}>
                                        <label htmlFor="chkPhone">
                                            Contact Phone <span className="req">*</span>
                                        </label>
                                        <input
                                            id="chkPhone"
                                            type="tel"
                                            placeholder="04XX XXX XXX"
                                            {...register("phone", {
                                                required: "Phone number is required for courier delivery."
                                            })}
                                        />
                                        {errors.phone && (
                                            <span className="err_msg">
                                                <FaExclamationCircle /> {errors.phone.message}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Saved Addresses Picker (Shown when Logged In) */}
                                {savedAddresses.length > 0 && (
                                    <div className="saved_addresses_picker">
                                        <div className="picker_head">
                                            <span>Saved Delivery Addresses</span>
                                            <Link to="/account/addresses" className="manage_addr_link">
                                                <FaEdit /> Manage Addresses
                                            </Link>
                                        </div>

                                        <div className="saved_addr_grid">
                                            {savedAddresses.map((addr) => {
                                                const isActive = selectedAddressId === addr.id;
                                                return (
                                                    <button
                                                        key={addr.id}
                                                        type="button"
                                                        className={`saved_addr_tile ${
                                                            isActive ? "active" : ""
                                                        }`}
                                                        onClick={() => setSelectedAddressId(addr.id)}
                                                    >
                                                        <div className="tile_top">
                                                            <strong>
                                                                <FaMapMarkerAlt /> {addr.label}
                                                            </strong>
                                                            {addr.isDefault && (
                                                                <span className="def_tag">Default</span>
                                                            )}
                                                        </div>
                                                        <p>
                                                            {addr.firstName} {addr.lastName}
                                                            <br />
                                                            {addr.street}, {addr.suburb} {addr.state}{" "}
                                                            {addr.postcode}
                                                        </p>
                                                    </button>
                                                );
                                            })}

                                            <button
                                                type="button"
                                                className={`saved_addr_tile add_new_tile ${
                                                    selectedAddressId === "new" ? "active" : ""
                                                }`}
                                                onClick={() => setSelectedAddressId("new")}
                                            >
                                                <FaPlus />
                                                <span>Deliver to a Different Address</span>
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* New Delivery Address Form Fields */}
                                <AnimatePresence initial={false}>
                                    {selectedAddressId === "new" && (
                                        <motion.div
                                            className="new_address_fields"
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: "auto" }}
                                            exit={{ opacity: 0, height: 0 }}
                                            transition={{ duration: 0.25 }}
                                        >
                                            <div className="fields_two_col">
                                                <div
                                                    className={`form_field ${
                                                        errors.firstName ? "has_error" : ""
                                                    }`}
                                                >
                                                    <label>
                                                        First Name <span className="req">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        placeholder="Recipient first name"
                                                        {...register("firstName", {
                                                            required:
                                                                selectedAddressId === "new"
                                                                    ? "First name is required."
                                                                    : false
                                                        })}
                                                    />
                                                    {errors.firstName && (
                                                        <span className="err_msg">
                                                            <FaExclamationCircle />{" "}
                                                            {errors.firstName.message}
                                                        </span>
                                                    )}
                                                </div>

                                                <div
                                                    className={`form_field ${
                                                        errors.lastName ? "has_error" : ""
                                                    }`}
                                                >
                                                    <label>
                                                        Last Name <span className="req">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        placeholder="Recipient last name"
                                                        {...register("lastName", {
                                                            required:
                                                                selectedAddressId === "new"
                                                                    ? "Last name is required."
                                                                    : false
                                                        })}
                                                    />
                                                    {errors.lastName && (
                                                        <span className="err_msg">
                                                            <FaExclamationCircle />{" "}
                                                            {errors.lastName.message}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="form_field">
                                                <label>Company / Organisation</label>
                                                <input
                                                    type="text"
                                                    placeholder="Company name (optional)"
                                                    {...register("company")}
                                                />
                                            </div>

                                            <div
                                                className={`form_field ${
                                                    errors.street ? "has_error" : ""
                                                }`}
                                            >
                                                <label>
                                                    Street Address <span className="req">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    placeholder="Unit, Building, Street Number & Name"
                                                    {...register("street", {
                                                        required:
                                                            selectedAddressId === "new"
                                                                ? "Street address is required."
                                                                : false
                                                    })}
                                                />
                                                {errors.street && (
                                                    <span className="err_msg">
                                                        <FaExclamationCircle /> {errors.street.message}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="fields_three_col">
                                                <div
                                                    className={`form_field ${
                                                        errors.suburb ? "has_error" : ""
                                                    }`}
                                                >
                                                    <label>
                                                        Suburb / City <span className="req">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. Sydney"
                                                        {...register("suburb", {
                                                            required:
                                                                selectedAddressId === "new"
                                                                    ? "Suburb is required."
                                                                    : false
                                                        })}
                                                    />
                                                    {errors.suburb && (
                                                        <span className="err_msg">
                                                            <FaExclamationCircle />{" "}
                                                            {errors.suburb.message}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="form_field">
                                                    <label>
                                                        State <span className="req">*</span>
                                                    </label>
                                                    <Controller
                                                        name="state"
                                                        control={control}
                                                        render={({ field }) => (
                                                            <CustomDropdown
                                                                options={AU_STATE_OPTIONS}
                                                                value={field.value}
                                                                fieldName="state"
                                                                placeholder="Select State"
                                                                onSelect={(_, val) => field.onChange(val)}
                                                            />
                                                        )}
                                                    />
                                                </div>

                                                <div
                                                    className={`form_field ${
                                                        errors.postcode ? "has_error" : ""
                                                    }`}
                                                >
                                                    <label>
                                                        Postcode <span className="req">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        maxLength={4}
                                                        placeholder="2000"
                                                        {...register("postcode", {
                                                            required:
                                                                selectedAddressId === "new"
                                                                    ? "Postcode is required."
                                                                    : false,
                                                            pattern:
                                                                selectedAddressId === "new"
                                                                    ? {
                                                                          value: /^\d{4}$/,
                                                                          message: "4-digit AU postcode"
                                                                      }
                                                                    : undefined
                                                        })}
                                                    />
                                                    {errors.postcode && (
                                                        <span className="err_msg">
                                                            <FaExclamationCircle />{" "}
                                                            {errors.postcode.message}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            {authUser && (
                                                <label className="chk_inline_checkbox">
                                                    <input type="checkbox" {...register("saveAddress")} />
                                                    <span>Save this address to my account</span>
                                                </label>
                                            )}
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Billing Address Toggle */}
                                <div className="billing_toggle_wrap">
                                    <label className="chk_inline_checkbox">
                                        <input
                                            type="checkbox"
                                            checked={billingSameAsShipping}
                                            onChange={(e) => setBillingSameAsShipping(e.target.checked)}
                                        />
                                        <span>Billing address is the same as delivery address</span>
                                    </label>

                                    <AnimatePresence initial={false}>
                                        {!billingSameAsShipping && (
                                            <motion.div
                                                className="billing_extra_fields"
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: "auto" }}
                                                exit={{ opacity: 0, height: 0 }}
                                                transition={{ duration: 0.22 }}
                                            >
                                                <div className="form_field">
                                                    <label>Billing Company / Name</label>
                                                    <input
                                                        type="text"
                                                        placeholder="Company or billing contact"
                                                        {...register("billingCompany")}
                                                    />
                                                </div>
                                                <div className="form_field">
                                                    <label>
                                                        Billing Street Address <span className="req">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        placeholder="Billing street address"
                                                        {...register("billingStreet", {
                                                            required: !billingSameAsShipping
                                                                ? "Billing street address is required."
                                                                : false
                                                        })}
                                                    />
                                                    {errors.billingStreet && (
                                                        <span className="err_msg">
                                                            <FaExclamationCircle />{" "}
                                                            {errors.billingStreet.message}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="fields_three_col">
                                                    <div className="form_field">
                                                        <label>Suburb *</label>
                                                        <input
                                                            type="text"
                                                            placeholder="Suburb"
                                                            {...register("billingSuburb", {
                                                                required: !billingSameAsShipping
                                                                    ? "Billing suburb is required."
                                                                    : false
                                                            })}
                                                        />
                                                    </div>
                                                    <div className="form_field">
                                                        <label>State *</label>
                                                        <Controller
                                                            name="billingState"
                                                            control={control}
                                                            render={({ field }) => (
                                                                <CustomDropdown
                                                                    options={AU_STATE_OPTIONS}
                                                                    value={field.value}
                                                                    fieldName="billingState"
                                                                    placeholder="Select State"
                                                                    onSelect={(_, val) =>
                                                                        field.onChange(val)
                                                                    }
                                                                />
                                                            )}
                                                        />
                                                    </div>
                                                    <div className="form_field">
                                                        <label>Postcode *</label>
                                                        <input
                                                            type="text"
                                                            maxLength={4}
                                                            placeholder="2000"
                                                            {...register("billingPostcode", {
                                                                required: !billingSameAsShipping
                                                                    ? "Postcode required."
                                                                    : false
                                                            })}
                                                        />
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </motion.div>

                            {/* STEP 02: Shipping Method */}
                            <motion.div
                                className="checkout_step_card"
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: false, amount: "some" }}
                                transition={{ duration: 0.45, ease: EASE }}
                            >
                                <div className="step_head">
                                    <span className="step_num">02</span>
                                    <div>
                                        <h2>Shipping Method</h2>
                                        <small>Select your preferred Australian delivery speed</small>
                                    </div>
                                </div>

                                <div className="shipping_options_stack">
                                    {SHIPPING_METHODS.map((method) => {
                                        const isActive = shippingMethodId === method.id;
                                        return (
                                            <button
                                                key={method.id}
                                                type="button"
                                                className={`shipping_option_row ${
                                                    isActive ? "active" : ""
                                                }`}
                                                onClick={() => setShippingMethodId(method.id)}
                                            >
                                                <div className="opt_left">
                                                    <span className="radio_dot" />
                                                    <div>
                                                        <strong>{method.title}</strong>
                                                        <span>{method.eta}</span>
                                                    </div>
                                                </div>
                                                <strong className="opt_price">
                                                    {method.price === 0
                                                        ? "FREE"
                                                        : formatCurrency(method.price)}
                                                </strong>
                                            </button>
                                        );
                                    })}
                                </div>
                            </motion.div>

                            {/* STEP 03: Payment Method & Order Notes */}
                            <motion.div
                                className="checkout_step_card"
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: false, amount: "some" }}
                                transition={{ duration: 0.45, ease: EASE }}
                            >
                                <div className="step_head">
                                    <span className="step_num">03</span>
                                    <div>
                                        <h2>Payment Method</h2>
                                        <small>All transactions are encrypted and GST-invoice ready</small>
                                    </div>
                                </div>

                                <div className="payment_tabs_grid">
                                    {PAYMENT_METHODS.map((pm) => (
                                        <button
                                            key={pm.id}
                                            type="button"
                                            className={`payment_tab_btn ${
                                                paymentMethod === pm.id ? "active" : ""
                                            }`}
                                            onClick={() => setPaymentMethod(pm.id)}
                                        >
                                            <span className="pm_icon">{pm.icon}</span>
                                            <div className="pm_copy">
                                                <strong>{pm.label}</strong>
                                                <small>{pm.sub}</small>
                                            </div>
                                        </button>
                                    ))}
                                </div>

                                {/* Payment Sub-Panels */}
                                {paymentMethod === "card" && (
                                    <div className="payment_detail_panel">
                                        <div
                                            className={`form_field ${
                                                errors.cardName ? "has_error" : ""
                                            }`}
                                        >
                                            <label>
                                                Name on Card <span className="req">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="Full name as shown on card"
                                                {...register("cardName", {
                                                    required:
                                                        paymentMethod === "card"
                                                            ? "Cardholder name is required."
                                                            : false
                                                })}
                                            />
                                            {errors.cardName && (
                                                <span className="err_msg">
                                                    <FaExclamationCircle /> {errors.cardName.message}
                                                </span>
                                            )}
                                        </div>

                                        <div
                                            className={`form_field ${
                                                errors.cardNumber ? "has_error" : ""
                                            }`}
                                        >
                                            <label>
                                                Card Number <span className="req">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                maxLength={19}
                                                placeholder="4532 0000 0000 0000"
                                                {...register("cardNumber", {
                                                    required:
                                                        paymentMethod === "card"
                                                            ? "Card number is required."
                                                            : false,
                                                    minLength:
                                                        paymentMethod === "card"
                                                            ? {
                                                                  value: 13,
                                                                  message:
                                                                      "Enter a valid card number."
                                                              }
                                                            : undefined
                                                })}
                                            />
                                            {errors.cardNumber && (
                                                <span className="err_msg">
                                                    <FaExclamationCircle /> {errors.cardNumber.message}
                                                </span>
                                            )}
                                        </div>

                                        <div className="fields_two_col">
                                            <div
                                                className={`form_field ${
                                                    errors.cardExpiry ? "has_error" : ""
                                                }`}
                                            >
                                                <label>
                                                    Expiry (MM/YY) <span className="req">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    maxLength={5}
                                                    placeholder="08/29"
                                                    {...register("cardExpiry", {
                                                        required:
                                                            paymentMethod === "card"
                                                                ? "Expiry date is required."
                                                                : false,
                                                        pattern:
                                                            paymentMethod === "card"
                                                                ? {
                                                                      value: /^(0[1-9]|1[0-2])\/\d{2}$/,
                                                                      message: "Use MM/YY format."
                                                                  }
                                                                : undefined
                                                    })}
                                                />
                                                {errors.cardExpiry && (
                                                    <span className="err_msg">
                                                        <FaExclamationCircle />{" "}
                                                        {errors.cardExpiry.message}
                                                    </span>
                                                )}
                                            </div>

                                            <div
                                                className={`form_field ${
                                                    errors.cardCvc ? "has_error" : ""
                                                }`}
                                            >
                                                <label>
                                                    CVV / CVC <span className="req">*</span>
                                                </label>
                                                <input
                                                    type="password"
                                                    maxLength={4}
                                                    placeholder="123"
                                                    {...register("cardCvc", {
                                                        required:
                                                            paymentMethod === "card"
                                                                ? "Security code is required."
                                                                : false,
                                                        pattern:
                                                            paymentMethod === "card"
                                                                ? {
                                                                      value: /^\d{3,4}$/,
                                                                      message: "3 or 4 digits."
                                                                  }
                                                                : undefined
                                                    })}
                                                />
                                                {errors.cardCvc && (
                                                    <span className="err_msg">
                                                        <FaExclamationCircle /> {errors.cardCvc.message}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {paymentMethod === "eft" && (
                                    <div className="payment_info_banner">
                                        <strong>Direct Bank Transfer (EFT):</strong> Upon placing your
                                        order, you will receive an official Star Promotional Products tax
                                        invoice with our BSB and Account details. Production starts once
                                        remittance is received.
                                    </div>
                                )}

                                {paymentMethod === "po" && (
                                    <div className="payment_detail_panel">
                                        <div
                                            className={`form_field ${
                                                errors.poNumber ? "has_error" : ""
                                            }`}
                                        >
                                            <label>
                                                Purchase Order (PO) Number <span className="req">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="e.g. PO-2026-4491"
                                                {...register("poNumber", {
                                                    required:
                                                        paymentMethod === "po"
                                                            ? "Purchase Order number is required."
                                                            : false
                                                })}
                                            />
                                            {errors.poNumber && (
                                                <span className="err_msg">
                                                    <FaExclamationCircle /> {errors.poNumber.message}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Optional Event Deadline / Delivery Instructions */}
                                <div className="form_field order_notes_field">
                                    <label htmlFor="chkNotes">
                                        Order Notes / Target Event Date (Optional)
                                    </label>
                                    <textarea
                                        id="chkNotes"
                                        rows={3}
                                        placeholder="Let us know your required event date, courier access notes, or artwork instructions..."
                                        {...register("orderNotes")}
                                    />
                                </div>
                            </motion.div>
                        </div>

                        {/* RIGHT COLUMN: Sticky Order Summary & Place Order */}
                        <aside className="checkout_summary_col">
                            <div className="checkout_summary_card">
                                <div className="summary_head">
                                    <div>
                                        <h2>Order Summary</h2>
                                        <span>{totalUnits} total pcs</span>
                                    </div>
                                    <Link to="/cart" className="edit_cart_link">
                                        Edit Cart
                                    </Link>
                                </div>

                                {/* Cart Items Preview */}
                                <div className="summary_items_list">
                                    {cartItems.map((item) => (
                                        <div key={item.id} className="sum_item_row">
                                            <div className="sum_thumb">
                                                <img src={item.image} alt={item.name} loading="lazy" />
                                                <span className="qty_bubble">{item.quantity}</span>
                                            </div>
                                            <div className="sum_meta">
                                                <strong>{item.name}</strong>
                                                <span>
                                                    SKU: {item.sku} &bull; {item.colour}
                                                    {item.size ? ` • ${item.size}` : ""}
                                                </span>
                                            </div>
                                            <strong className="sum_price">
                                                {formatCurrency(item.unitPrice * item.quantity)}
                                            </strong>
                                        </div>
                                    ))}
                                </div>

                                {/* Compact Discount Code Box */}
                                <div className="summary_coupon_box">
                                    <div className="coupon_input_wrap">
                                        <FaTag className="tag_ico" />
                                        <input
                                            type="text"
                                            placeholder="Discount code (STAR10)"
                                            value={couponInput}
                                            onChange={(e) => setCouponInput(e.target.value)}
                                        />
                                        <button type="button" onClick={handleApplyCoupon}>
                                            Apply
                                        </button>
                                    </div>

                                    {appliedCoupon && (
                                        <div className="applied_tag">
                                            <span>
                                                <FaCheckCircle /> <strong>{appliedCoupon.code}</strong>
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setAppliedCoupon(null);
                                                    setCouponInput("");
                                                }}
                                                aria-label="Remove coupon"
                                            >
                                                <FaTimes />
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {/* Totals Breakdown */}
                                <div className="summary_totals_rows">
                                    <div className="t_row">
                                        <span>Sub-Total:</span>
                                        <strong>{formatCurrency(subTotal)}</strong>
                                    </div>
                                    {discountAmount > 0 && (
                                        <div className="t_row discount">
                                            <span>Discount ({appliedCoupon.code}):</span>
                                            <strong>-{formatCurrency(discountAmount)}</strong>
                                        </div>
                                    )}
                                    <div className="t_row">
                                        <span>Shipping ({activeShippingMethod.id}):</span>
                                        <strong>
                                            {shippingCost === 0 ? "FREE" : formatCurrency(shippingCost)}
                                        </strong>
                                    </div>
                                    <div className="t_row">
                                        <span>Tax {Math.round(taxRate * 100)}%:</span>
                                        <strong>{formatCurrency(taxAmount)}</strong>
                                    </div>
                                </div>

                                <div className="summary_grand_box">
                                    <span>Total:</span>
                                    <strong>{formatCurrency(grandTotal)}</strong>
                                </div>

                                {/* Terms Checkbox */}
                                <label className="terms_agree_row">
                                    <input
                                        type="checkbox"
                                        checked={agreedTerms}
                                        onChange={(e) => setAgreedTerms(e.target.checked)}
                                    />
                                    <span>
                                        I agree with the terms of service and adhere to them unconditionally{" "}
                                        <button
                                            type="button"
                                            className="read_link"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setIsTermsModalOpen(true);
                                            }}
                                        >
                                            (read)
                                        </button>
                                    </span>
                                </label>

                                <CustomButton
                                    btnType="submit"
                                    btnTitle={`PLACE ORDER • ${formatCurrency(grandTotal)}`}
                                    btnStyle="btn_navy_filled"
                                    btnSize="size_md"
                                    icon={<FaLock />}
                                    isLoading={isPlacingOrder}
                                    className="btn_w_100 place_order_btn"
                                />

                                <div className="checkout_trust_foot">
                                    <span>
                                        <FaShieldAlt /> 100% Product Quality Guarantee
                                    </span>
                                    <span>
                                        <FaTruck /> Tracked Australia-Wide Delivery
                                    </span>
                                </div>
                            </div>
                        </aside>
                    </form>
                </div>
            </section>

            {/* Terms of Service Modal */}
            <CustomModal
                isOpen={isTermsModalOpen}
                onClose={() => setIsTermsModalOpen(false)}
                title="Terms of Service — Star Promotional Products"
                headerSizeClassName="medium"
                bodyContent={
                    <div className="checkout_terms_body">
                        <p>
                            By placing an order with <strong>Star Promotional Products</strong>, you
                            agree to our standard Australian wholesale terms:
                        </p>
                        <ul>
                            <li>
                                Custom-decorated orders enter production only after written digital proof
                                approval.
                            </li>
                            <li>
                                Express courier dispatch applies once production is complete across all
                                Australian metro and regional hubs.
                            </li>
                            <li>
                                All merchandise is backed by our 100% Product Quality Guarantee and
                                support on 1300 853 435.
                            </li>
                        </ul>
                    </div>
                }
                footerButtons={
                    <CustomButton
                        btnTitle="Accept Terms"
                        btnStyle="btn_navy_filled"
                        btnSize="size_sm"
                        btnClick={() => {
                            setAgreedTerms(true);
                            setIsTermsModalOpen(false);
                        }}
                    />
                }
            />
        </div>
    );
};