// src\components\pages\AdminPanel\StoreSettings\index.jsx
import React, { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { motion } from "motion/react";
import { toast } from "react-toastify";
import {
    FaStore,
    FaDollarSign,
    FaTruck,
    FaPalette,
    FaBell,
    FaSave,
    FaUndoAlt,
    FaExclamationCircle
} from "react-icons/fa";
import CustomButton from "../../../CustomCompos/CustomButton";
import CustomDropdown from "../../../CustomCompos/CustomDropdown";
import CustomModal from "../../../CustomCompos/CustomModal";
import ImageUploadCompo from "../../../CustomCompos/ImageUploadCompo";
import Loader from "../../../CustomCompos/Loader";
import "./storeSettings.scss";

const EASE = [0.16, 1, 0.3, 1];
const SETTINGS_STORAGE_KEY = "sp_store_settings";

const SETTINGS_TABS = [
    { id: "general", label: "General & Branding", icon: <FaStore /> },
    { id: "pricing", label: "Pricing & Wholesale", icon: <FaDollarSign /> },
    { id: "shipping", label: "Shipping & Freight", icon: <FaTruck /> },
    { id: "artwork", label: "Artwork & Proofing", icon: <FaPalette /> },
    { id: "notifications", label: "Notifications & SEO", icon: <FaBell /> }
];

const CURRENCY_OPTIONS = [
    { label: "Australian Dollar (AUD $)", value: "AUD" },
    { label: "New Zealand Dollar (NZD $)", value: "NZD" },
    { label: "US Dollar (USD $)", value: "USD" }
];

const TAX_DISPLAY_OPTIONS = [
    { label: "Excluding GST (Wholesale Standard)", value: "excl_gst" },
    { label: "Including GST", value: "incl_gst" }
];

const AU_STATE_LIST = [
    { key: "NSW", label: "New South Wales (NSW)" },
    { key: "VIC", label: "Victoria (VIC)" },
    { key: "QLD", label: "Queensland (QLD)" },
    { key: "SA", label: "South Australia (SA)" },
    { key: "WA", label: "Western Australia (WA)" },
    { key: "ACT", label: "Australian Capital Territory (ACT)" },
    { key: "TAS", label: "Tasmania (TAS)" },
    { key: "NT", label: "Northern Territory (NT)" }
];

const DEFAULT_STORE_SETTINGS = {
    // 1. General & Branding
    storeName: "Star Promotional Products",
    tagline: "Australian Wholesale Promotional Merchandise & Custom Branding",
    abn: "51 824 753 556",
    supportEmail: "sales@starpromotions.com.au",
    artworkEmail: "artwork@starpromotions.com.au",
    phone: "1300 853 435",
    businessHours: "Mon – Fri: 8:30 AM – 5:00 PM AEST",
    warehouseAddress: "Unit 8, 42 Eagle Farm Road, Pinkenba QLD 4008, Australia",
    logoFiles: [],
    faviconFiles: [],

    // 2. Pricing, Tax & Wholesale
    currency: "AUD",
    gstRate: 10,
    priceDisplayMode: "excl_gst",
    defaultSetupFee: 55.0,
    minOrderValue: 0,
    priceDisclaimer: "All prices shown in AUD excluding GST.",
    enableEmailQuote: true,
    enableSampleRequests: true,
    allowGuestCheckout: false,

    // 3. Shipping & Freight (Australia)
    defaultCourier: "StarTrack Express",
    freeShippingThreshold: 2500,
    defaultDispatchNote: "Express Australia-wide courier delivery from Brisbane",
    enableWarehousePickup: true,
    shippingRates: {
        NSW: 25.0,
        VIC: 25.0,
        QLD: 28.0,
        SA: 30.0,
        WA: 35.0,
        ACT: 25.0,
        TAS: 34.0,
        NT: 40.0
    },

    // 4. Artwork & Proofing
    acceptedArtworkFormats: ".ai, .eps, .pdf, .svg, .png, .jpg",
    maxArtworkSizeMb: 25,
    vectorRedrawFee: 35.0,
    requireProofApproval: true,
    artworkGuidelines:
        "Please supply vector artwork (.ai, .eps, or editable .pdf) with all fonts converted to outlines. Custom-branded orders enter production only after written approval of digital proofs.",

    // 5. Notifications & SEO
    orderAlertEmails: "orders@starpromotions.com.au",
    quoteAlertEmails: "quotes@starpromotions.com.au",
    autoEmailOrderUpdates: true,
    autoEmailProofAlerts: true,
    seoTitle: "Star Promotional Products | Wholesale Branded Merchandise Australia",
    seoDescription:
        "Shop Australian wholesale promotional clothing, custom bags, drinkware, headwear, and event merchandise with fast Australia-wide dispatch.",
    facebookUrl: "https://facebook.com/starpromotionsau",
    instagramUrl: "https://instagram.com/starpromotionsau",
    linkedinUrl: "https://linkedin.com/company/starpromotionsau"
};

const areEqual = (a, b) => {
    try {
        return JSON.stringify(a) === JSON.stringify(b);
    } catch {
        return a === b;
    }
};

const computeChangedFields = (initialObj, currentObj) => {
    const diff = {};
    Object.keys(currentObj).forEach((key) => {
        if (!areEqual(initialObj[key], currentObj[key])) {
            diff[key] = currentObj[key];
        }
    });
    return diff;
};

export default function StoreSettings() {
    const [activeTab, setActiveTab] = useState("general");
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [savedSnapshot, setSavedSnapshot] = useState(DEFAULT_STORE_SETTINGS);
    const [isResetModalOpen, setIsResetModalOpen] = useState(false);

    const {
        register,
        control,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm({
        mode: "onTouched",
        defaultValues: DEFAULT_STORE_SETTINGS
    });

    // ================= GET STORE SETTINGS =================
    useEffect(() => {
        let isMounted = true;
        const fetchSettings = async () => {
            setIsLoading(true);
            try {
                /**
                 * REPLACE WITH YOUR GET API CALL:
                 * const { data } = await apiToken.get("/admin/settings");
                 * const loaded = { ...DEFAULT_STORE_SETTINGS, ...(data.payload || {}) };
                 */
                console.log("[STORE SETTINGS GET] Fetching store configuration...");
                let stored = null;
                try {
                    stored = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY));
                } catch {
                    stored = null;
                }

                const merged = {
                    ...DEFAULT_STORE_SETTINGS,
                    ...(stored || {}),
                    shippingRates: {
                        ...DEFAULT_STORE_SETTINGS.shippingRates,
                        ...(stored?.shippingRates || {})
                    }
                };

                if (isMounted) {
                    setSavedSnapshot(merged);
                    reset(merged);
                }
            } finally {
                if (isMounted) setIsLoading(false);
            }
        };

        fetchSettings();
        return () => {
            isMounted = false;
        };
    }, [reset]);

    // ================= SAVE / UPDATE SETTINGS (CHANGED FIELDS ONLY) =================
    const onSubmitSettings = async (rawData) => {
        const normalized = {
            ...rawData,
            gstRate: Number(rawData.gstRate || 0),
            defaultSetupFee: Number(rawData.defaultSetupFee || 0),
            minOrderValue: Number(rawData.minOrderValue || 0),
            freeShippingThreshold: Number(rawData.freeShippingThreshold || 0),
            maxArtworkSizeMb: Number(rawData.maxArtworkSizeMb || 10),
            vectorRedrawFee: Number(rawData.vectorRedrawFee || 0),
            shippingRates: Object.fromEntries(
                AU_STATE_LIST.map(({ key }) => [
                    key,
                    Number(rawData.shippingRates?.[key] ?? 0)
                ])
            )
        };

        const changedPayload = computeChangedFields(savedSnapshot, normalized);

        if (Object.keys(changedPayload).length === 0) {
            toast.info("No changes made to store settings.");
            return;
        }

        setIsSaving(true);
        try {
            console.log("[STORE SETTINGS UPDATE PAYLOAD (Changed Fields Only)]:", changedPayload);

            /**
             * REPLACE WITH YOUR PATCH/PUT API CALL:
             * await apiToken.patch("/admin/settings", changedPayload);
             */
            try {
                localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(normalized));
            } catch {
                // ignore storage errors
            }

            setSavedSnapshot(normalized);
            reset(normalized);
            toast.success("Store settings saved successfully!");
        } finally {
            setIsSaving(false);
        }
    };

    const handleConfirmResetDefaults = () => {
        try {
            localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(DEFAULT_STORE_SETTINGS));
        } catch {
            // ignore storage errors
        }
        setSavedSnapshot(DEFAULT_STORE_SETTINGS);
        reset(DEFAULT_STORE_SETTINGS);
        setIsResetModalOpen(false);
        toast.info("Store settings restored to defaults.");
    };

    const onValidationError = () => {
        toast.warning("Please fix the highlighted validation errors before saving.");
    };

    if (isLoading) {
        return <Loader text="Loading store settings..." />;
    }

    return (
        <div className="store_settings_page">
            {/* Page Header */}
            <motion.div
                className="settings_top_bar"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: EASE }}
            >
                <div className="settings_heading_col">
                    <h1>Store Settings</h1>
                    <p>
                        Configure storefront identity, wholesale GST & setup fees, Australian
                        state shipping rates, artwork rules, and notification emails.
                    </p>
                </div>

                <div className="settings_header_actions">
                    <CustomButton
                        btnTitle="Reset Defaults"
                        btnStyle="btn_white_outline"
                        btnSize="size_sm"
                        icon={<FaUndoAlt />}
                        btnClick={() => setIsResetModalOpen(true)}
                    />
                    <CustomButton
                        btnTitle="Save Settings"
                        btnStyle="btn_navy_filled"
                        btnSize="size_sm"
                        icon={<FaSave />}
                        isLoading={isSaving}
                        btnClick={() =>
                            document.getElementById("storeSettingsForm")?.requestSubmit()
                        }
                    />
                </div>
            </motion.div>

            {/* Tab Navigation Bar */}
            <div className="settings_tabs_bar" role="tablist" aria-label="Store Settings Sections">
                {SETTINGS_TABS.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={activeTab === tab.id}
                        className={`settings_tab_btn ${activeTab === tab.id ? "active" : ""}`}
                        onClick={() => setActiveTab(tab.id)}
                    >
                        {tab.icon}
                        <span>{tab.label}</span>
                    </button>
                ))}
            </div>

            {/* Settings Form */}
            <form
                id="storeSettingsForm"
                className="settings_form_card"
                onSubmit={handleSubmit(onSubmitSettings, onValidationError)}
                noValidate
            >
                {/* ================= TAB 1: GENERAL & BRANDING ================= */}
                {activeTab === "general" && (
                    <div className="settings_section_body">
                        <div className="section_intro">
                            <h2>General & Storefront Branding</h2>
                            <p>
                                Core business identity displayed across headers, invoices, quotes,
                                and customer emails.
                            </p>
                        </div>

                        <div className="settings_grid cols_2">
                            <div className={`st_field ${errors.storeName ? "has_error" : ""}`}>
                                <label htmlFor="st_storeName">
                                    Store Name <span className="req_star">*</span>
                                </label>
                                <input
                                    id="st_storeName"
                                    type="text"
                                    placeholder="e.g. Star Promotional Products"
                                    {...register("storeName", {
                                        required: "Store name is required."
                                    })}
                                />
                                {errors.storeName && (
                                    <span className="st_err">
                                        <FaExclamationCircle /> {errors.storeName.message}
                                    </span>
                                )}
                            </div>

                            <div className={`st_field ${errors.abn ? "has_error" : ""}`}>
                                <label htmlFor="st_abn">Australian Business Number (ABN)</label>
                                <input
                                    id="st_abn"
                                    type="text"
                                    placeholder="e.g. 51 824 753 556"
                                    {...register("abn", {
                                        pattern: {
                                            value: /^(\d[\s]?){11}$|^$/,
                                            message: "ABN must contain 11 digits."
                                        }
                                    })}
                                />
                                {errors.abn && (
                                    <span className="st_err">
                                        <FaExclamationCircle /> {errors.abn.message}
                                    </span>
                                )}
                            </div>

                            <div className="st_field span_full">
                                <label htmlFor="st_tagline">Storefront Tagline</label>
                                <input
                                    id="st_tagline"
                                    type="text"
                                    placeholder="Short brand positioning statement"
                                    {...register("tagline")}
                                />
                            </div>

                            <div className={`st_field ${errors.supportEmail ? "has_error" : ""}`}>
                                <label htmlFor="st_supportEmail">
                                    Primary Sales / Support Email <span className="req_star">*</span>
                                </label>
                                <input
                                    id="st_supportEmail"
                                    type="email"
                                    placeholder="sales@starpromotions.com.au"
                                    {...register("supportEmail", {
                                        required: "Support email is required.",
                                        pattern: {
                                            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                            message: "Enter a valid email address."
                                        }
                                    })}
                                />
                                {errors.supportEmail && (
                                    <span className="st_err">
                                        <FaExclamationCircle /> {errors.supportEmail.message}
                                    </span>
                                )}
                            </div>

                            <div className={`st_field ${errors.artworkEmail ? "has_error" : ""}`}>
                                <label htmlFor="st_artworkEmail">Artwork Desk Email</label>
                                <input
                                    id="st_artworkEmail"
                                    type="email"
                                    placeholder="artwork@starpromotions.com.au"
                                    {...register("artworkEmail", {
                                        pattern: {
                                            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$|^$/,
                                            message: "Enter a valid email address."
                                        }
                                    })}
                                />
                                {errors.artworkEmail && (
                                    <span className="st_err">
                                        <FaExclamationCircle /> {errors.artworkEmail.message}
                                    </span>
                                )}
                            </div>

                            <div className={`st_field ${errors.phone ? "has_error" : ""}`}>
                                <label htmlFor="st_phone">
                                    Customer Hotline / Phone <span className="req_star">*</span>
                                </label>
                                <input
                                    id="st_phone"
                                    type="tel"
                                    placeholder="e.g. 1300 853 435"
                                    {...register("phone", {
                                        required: "Phone number is required."
                                    })}
                                />
                                {errors.phone && (
                                    <span className="st_err">
                                        <FaExclamationCircle /> {errors.phone.message}
                                    </span>
                                )}
                            </div>

                            <div className="st_field">
                                <label htmlFor="st_businessHours">Business Hours</label>
                                <input
                                    id="st_businessHours"
                                    type="text"
                                    placeholder="Mon – Fri: 8:30 AM – 5:00 PM AEST"
                                    {...register("businessHours")}
                                />
                            </div>

                            <div className="st_field span_full">
                                <label htmlFor="st_warehouseAddress">
                                    Head Office / Dispatch Warehouse Address
                                </label>
                                <input
                                    id="st_warehouseAddress"
                                    type="text"
                                    placeholder="Full street address"
                                    {...register("warehouseAddress")}
                                />
                            </div>

                            <div className="st_field">
                                <label>Storefront Logo</label>
                                <Controller
                                    name="logoFiles"
                                    control={control}
                                    render={({ field }) => (
                                        <ImageUploadCompo
                                            isMultipleUpload={false}
                                            imgType="store-logo"
                                            acceptPdf={false}
                                            acceptVector={false}
                                            useAuthToken={false}
                                            value={Array.isArray(field.value) ? field.value : []}
                                            onChange={(files) => field.onChange(files)}
                                            helperLabel="Upload header & invoice logo (.png, .svg)"
                                        />
                                    )}
                                />
                            </div>

                            <div className="st_field">
                                <label>Browser Favicon</label>
                                <Controller
                                    name="faviconFiles"
                                    control={control}
                                    render={({ field }) => (
                                        <ImageUploadCompo
                                            isMultipleUpload={false}
                                            imgType="store-favicon"
                                            acceptPdf={false}
                                            acceptVector={false}
                                            useAuthToken={false}
                                            value={Array.isArray(field.value) ? field.value : []}
                                            onChange={(files) => field.onChange(files)}
                                            helperLabel="Upload square icon (64×64 .png)"
                                        />
                                    )}
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* ================= TAB 2: PRICING & WHOLESALE ================= */}
                {activeTab === "pricing" && (
                    <div className="settings_section_body">
                        <div className="section_intro">
                            <h2>Pricing, GST & Wholesale Rules</h2>
                            <p>
                                Control default currency, GST tax calculation, branding setup
                                fees, and B2B cart features.
                            </p>
                        </div>

                        <div className="settings_grid cols_3">
                            <div className="st_field">
                                <label>Store Currency</label>
                                <Controller
                                    name="currency"
                                    control={control}
                                    render={({ field }) => (
                                        <CustomDropdown
                                            options={CURRENCY_OPTIONS}
                                            value={field.value}
                                            fieldName="currency"
                                            placeholder="Select Currency"
                                            onSelect={(_, val) => field.onChange(val)}
                                        />
                                    )}
                                />
                            </div>

                            <div className={`st_field ${errors.gstRate ? "has_error" : ""}`}>
                                <label htmlFor="st_gstRate">
                                    GST / Tax Rate (%) <span className="req_star">*</span>
                                </label>
                                <input
                                    id="st_gstRate"
                                    type="number"
                                    step="0.5"
                                    min="0"
                                    max="30"
                                    {...register("gstRate", {
                                        required: "GST rate is required.",
                                        min: { value: 0, message: "Cannot be negative." },
                                        max: { value: 30, message: "Max 30%." }
                                    })}
                                />
                                {errors.gstRate && (
                                    <span className="st_err">
                                        <FaExclamationCircle /> {errors.gstRate.message}
                                    </span>
                                )}
                            </div>

                            <div className="st_field">
                                <label>Catalog Price Display</label>
                                <Controller
                                    name="priceDisplayMode"
                                    control={control}
                                    render={({ field }) => (
                                        <CustomDropdown
                                            options={TAX_DISPLAY_OPTIONS}
                                            value={field.value}
                                            fieldName="priceDisplayMode"
                                            placeholder="Select Display Mode"
                                            onSelect={(_, val) => field.onChange(val)}
                                        />
                                    )}
                                />
                            </div>

                            <div className={`st_field ${errors.defaultSetupFee ? "has_error" : ""}`}>
                                <label htmlFor="st_defaultSetupFee">
                                    Default Branding Setup Fee (AUD)
                                </label>
                                <input
                                    id="st_defaultSetupFee"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    {...register("defaultSetupFee", {
                                        min: { value: 0, message: "Cannot be negative." }
                                    })}
                                />
                                {errors.defaultSetupFee && (
                                    <span className="st_err">
                                        <FaExclamationCircle /> {errors.defaultSetupFee.message}
                                    </span>
                                )}
                            </div>

                            <div className="st_field">
                                <label htmlFor="st_minOrderValue">
                                    Minimum Cart Order Value (AUD)
                                </label>
                                <input
                                    id="st_minOrderValue"
                                    type="number"
                                    step="1"
                                    min="0"
                                    placeholder="0 for no minimum"
                                    {...register("minOrderValue")}
                                />
                                <small className="st_hint">Set 0 to allow any order value.</small>
                            </div>

                            <div className="st_field span_full">
                                <label htmlFor="st_priceDisclaimer">Global Price Disclaimer</label>
                                <input
                                    id="st_priceDisclaimer"
                                    type="text"
                                    placeholder="All prices shown in AUD excluding GST."
                                    {...register("priceDisclaimer")}
                                />
                            </div>
                        </div>

                        <div className="settings_toggles_group">
                            <label className="st_toggle_card">
                                <div className="toggle_text">
                                    <strong>Enable &ldquo;Email a Quote&rdquo; in Cart</strong>
                                    <span>
                                        Allows B2B buyers to email their cart as a formal wholesale
                                        quote request.
                                    </span>
                                </div>
                                <input type="checkbox" {...register("enableEmailQuote")} />
                                <span className="toggle_switch" />
                            </label>

                            <label className="st_toggle_card">
                                <div className="toggle_text">
                                    <strong>Enable Unbranded Sample Requests</strong>
                                    <span>
                                        Shows sample request option on Product Detail pages.
                                    </span>
                                </div>
                                <input type="checkbox" {...register("enableSampleRequests")} />
                                <span className="toggle_switch" />
                            </label>

                            <label className="st_toggle_card">
                                <div className="toggle_text">
                                    <strong>Allow Guest Checkout</strong>
                                    <span>
                                        Let customers complete checkout without creating a B2B
                                        account.
                                    </span>
                                </div>
                                <input type="checkbox" {...register("allowGuestCheckout")} />
                                <span className="toggle_switch" />
                            </label>
                        </div>
                    </div>
                )}

                {/* ================= TAB 3: SHIPPING & FREIGHT ================= */}
                {activeTab === "shipping" && (
                    <div className="settings_section_body">
                        <div className="section_intro">
                            <h2>Australian Shipping & State Freight Rates</h2>
                            <p>
                                Manage flat freight estimates used by the Cart Shipping Estimator
                                across Australian states and territories.
                            </p>
                        </div>

                        <div className="settings_grid cols_3">
                            <div className="st_field">
                                <label htmlFor="st_defaultCourier">Default Courier Carrier</label>
                                <input
                                    id="st_defaultCourier"
                                    type="text"
                                    placeholder="e.g. StarTrack Express"
                                    {...register("defaultCourier")}
                                />
                            </div>

                            <div className="st_field">
                                <label htmlFor="st_freeShip">
                                    Free Shipping Threshold (AUD)
                                </label>
                                <input
                                    id="st_freeShip"
                                    type="number"
                                    step="1"
                                    min="0"
                                    placeholder="0 to disable"
                                    {...register("freeShippingThreshold")}
                                />
                                <small className="st_hint">Set 0 to disable free freight.</small>
                            </div>

                            <div className="st_field">
                                <label htmlFor="st_dispatchNote">Cart Shipping Note</label>
                                <input
                                    id="st_dispatchNote"
                                    type="text"
                                    placeholder="Express Australia-wide courier delivery"
                                    {...register("defaultDispatchNote")}
                                />
                            </div>
                        </div>

                        <div className="state_rates_box">
                            <div className="state_rates_head">
                                <h3>State & Territory Flat Rates (AUD)</h3>
                                <span>Synced with Shopping Cart Estimator</span>
                            </div>

                            <div className="state_rates_grid">
                                {AU_STATE_LIST.map((st) => (
                                    <div key={st.key} className="st_field">
                                        <label htmlFor={`rate_${st.key}`}>{st.label}</label>
                                        <input
                                            id={`rate_${st.key}`}
                                            type="number"
                                            step="0.50"
                                            min="0"
                                            {...register(`shippingRates.${st.key}`, {
                                                min: { value: 0, message: "Min 0" }
                                            })}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="settings_toggles_group">
                            <label className="st_toggle_card">
                                <div className="toggle_text">
                                    <strong>Enable Brisbane Warehouse Pickup</strong>
                                    <span>
                                        Allow local Queensland clients to collect orders directly
                                        from the warehouse at $0 freight.
                                    </span>
                                </div>
                                <input type="checkbox" {...register("enableWarehousePickup")} />
                                <span className="toggle_switch" />
                            </label>
                        </div>
                    </div>
                )}

                {/* ================= TAB 4: ARTWORK & PROOFING ================= */}
                {activeTab === "artwork" && (
                    <div className="settings_section_body">
                        <div className="section_intro">
                            <h2>Artwork Upload & Digital Proof Policy</h2>
                            <p>
                                Define accepted file formats, upload limits, vector redraw fees,
                                and pre-production approval rules.
                            </p>
                        </div>

                        <div className="settings_grid cols_3">
                            <div className="st_field">
                                <label htmlFor="st_formats">Accepted Artwork File Formats</label>
                                <input
                                    id="st_formats"
                                    type="text"
                                    placeholder=".ai, .eps, .pdf, .svg, .png"
                                    {...register("acceptedArtworkFormats")}
                                />
                            </div>

                            <div className="st_field">
                                <label htmlFor="st_maxSize">Max Upload File Size (MB)</label>
                                <input
                                    id="st_maxSize"
                                    type="number"
                                    min="1"
                                    max="200"
                                    {...register("maxArtworkSizeMb")}
                                />
                            </div>

                            <div className="st_field">
                                <label htmlFor="st_redrawFee">
                                    Vector Redraw / Digitising Fee (AUD)
                                </label>
                                <input
                                    id="st_redrawFee"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    {...register("vectorRedrawFee")}
                                />
                            </div>

                            <div className="st_field span_full">
                                <label htmlFor="st_artGuidelines">
                                    Customer Artwork Upload Guidelines
                                </label>
                                <textarea
                                    id="st_artGuidelines"
                                    rows={4}
                                    placeholder="Instructions shown in Artwork modals and info pages..."
                                    {...register("artworkGuidelines")}
                                />
                            </div>
                        </div>

                        <div className="settings_toggles_group">
                            <label className="st_toggle_card">
                                <div className="toggle_text">
                                    <strong>
                                        Require Written Digital Proof Approval Before Production
                                    </strong>
                                    <span>
                                        Holds decorated orders in &ldquo;Proof Pending&rdquo; until
                                        the client approves the mockup.
                                    </span>
                                </div>
                                <input type="checkbox" {...register("requireProofApproval")} />
                                <span className="toggle_switch" />
                            </label>
                        </div>
                    </div>
                )}

                {/* ================= TAB 5: NOTIFICATIONS & SEO ================= */}
                {activeTab === "notifications" && (
                    <div className="settings_section_body">
                        <div className="section_intro">
                            <h2>Admin Alerts, Customer Emails & Default SEO</h2>
                            <p>
                                Manage internal notification recipients, automated emails, default
                                meta tags, and social links.
                            </p>
                        </div>

                        <div className="settings_grid cols_2">
                            <div className="st_field">
                                <label htmlFor="st_orderAlerts">
                                    New Order Alert Email(s)
                                </label>
                                <input
                                    id="st_orderAlerts"
                                    type="text"
                                    placeholder="orders@starpromotions.com.au"
                                    {...register("orderAlertEmails")}
                                />
                                <small className="st_hint">
                                    Separate multiple emails with a comma.
                                </small>
                            </div>

                            <div className="st_field">
                                <label htmlFor="st_quoteAlerts">
                                    New Quote & Enquiry Alert Email(s)
                                </label>
                                <input
                                    id="st_quoteAlerts"
                                    type="text"
                                    placeholder="quotes@starpromotions.com.au"
                                    {...register("quoteAlertEmails")}
                                />
                            </div>

                            <div className="st_field span_full">
                                <label htmlFor="st_seoTitle">Default SEO Meta Title</label>
                                <input
                                    id="st_seoTitle"
                                    type="text"
                                    {...register("seoTitle")}
                                />
                            </div>

                            <div className="st_field span_full">
                                <label htmlFor="st_seoDesc">Default SEO Meta Description</label>
                                <textarea
                                    id="st_seoDesc"
                                    rows={3}
                                    {...register("seoDescription")}
                                />
                            </div>

                            <div className="st_field">
                                <label htmlFor="st_fb">Facebook URL</label>
                                <input
                                    id="st_fb"
                                    type="url"
                                    placeholder="https://facebook.com/..."
                                    {...register("facebookUrl")}
                                />
                            </div>

                            <div className="st_field">
                                <label htmlFor="st_ig">Instagram URL</label>
                                <input
                                    id="st_ig"
                                    type="url"
                                    placeholder="https://instagram.com/..."
                                    {...register("instagramUrl")}
                                />
                            </div>

                            <div className="st_field span_full">
                                <label htmlFor="st_li">LinkedIn URL</label>
                                <input
                                    id="st_li"
                                    type="url"
                                    placeholder="https://linkedin.com/company/..."
                                    {...register("linkedinUrl")}
                                />
                            </div>
                        </div>

                        <div className="settings_toggles_group">
                            <label className="st_toggle_card">
                                <div className="toggle_text">
                                    <strong>Auto-Email Order & Tracking Status Updates</strong>
                                    <span>
                                        Notify customers automatically when order status or
                                        tracking changes.
                                    </span>
                                </div>
                                <input type="checkbox" {...register("autoEmailOrderUpdates")} />
                                <span className="toggle_switch" />
                            </label>

                            <label className="st_toggle_card">
                                <div className="toggle_text">
                                    <strong>Auto-Email Digital Proof Notifications</strong>
                                    <span>
                                        Send an email alert when a new digital artwork proof is
                                        uploaded for review.
                                    </span>
                                </div>
                                <input type="checkbox" {...register("autoEmailProofAlerts")} />
                                <span className="toggle_switch" />
                            </label>
                        </div>
                    </div>
                )}

                {/* Sticky Bottom Save Footer */}
                <div className="settings_form_footer">
                    <span className="footer_hint">
                        Only modified fields are sent when you save settings.
                    </span>
                    <div className="footer_btns">
                        <CustomButton
                            btnTitle="Discard Unsaved"
                            btnStyle="btn_white_outline"
                            btnSize="size_sm"
                            btnClick={() => {
                                reset(savedSnapshot);
                                toast.info("Unsaved changes discarded.");
                            }}
                        />
                        <CustomButton
                            btnType="submit"
                            btnTitle="Save Store Settings"
                            btnStyle="btn_navy_filled"
                            btnSize="size_sm"
                            icon={<FaSave />}
                            isLoading={isSaving}
                        />
                    </div>
                </div>
            </form>

            {/* Reset to Defaults Confirmation Modal */}
            <CustomModal
                isOpen={isResetModalOpen}
                onClose={() => setIsResetModalOpen(false)}
                title="Reset Store Settings to Defaults?"
                headerSizeClassName="small"
                bodyContent={
                    <p className="st_reset_copy">
                        This will restore all storefront, pricing, shipping, artwork, and SEO
                        settings back to their factory defaults. Are you sure?
                    </p>
                }
                footerButtons={
                    <>
                        <CustomButton
                            btnTitle="Cancel"
                            btnStyle="btn_white_outline"
                            btnSize="size_sm"
                            btnClick={() => setIsResetModalOpen(false)}
                        />
                        <CustomButton
                            btnTitle="Yes, Reset Defaults"
                            btnStyle="btn_danger_filled"
                            btnSize="size_sm"
                            btnClick={handleConfirmResetDefaults}
                        />
                    </>
                }
            />
        </div>
    );
};