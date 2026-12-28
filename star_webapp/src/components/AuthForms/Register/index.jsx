// src\components\AuthForms\Register\index.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { motion } from "motion/react";
import { toast } from "react-toastify";
import {
    FaUser,
    FaEnvelope,
    FaBuilding,
    FaLock,
    FaEye,
    FaEyeSlash,
    FaBell,
    FaArrowLeft,
    FaArrowRight,
    FaExclamationCircle,
    FaCheckCircle
} from "react-icons/fa";
import CustomButton from "../../CustomCompos/CustomButton";
import "./register.scss";

const EASE = [0.16, 1, 0.3, 1];
const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

export default function Register() {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors }
    } = useForm({
        mode: "onTouched",
        defaultValues: {
            firstName: "",
            lastName: "",
            email: "",
            companyName: "",
            newsletter: true,
            password: "",
            confirmPassword: ""
        }
    });

    const passwordValue = watch("password");
    const confirmPasswordValue = watch("confirmPassword");

    const onRegisterSubmit = async (formData) => {
        setIsSubmitting(true);
        try {
            const payload = {
                firstName: formData.firstName.trim(),
                lastName: formData.lastName.trim(),
                email: formData.email.trim(),
                companyName: formData.companyName.trim(),
                newsletter: Boolean(formData.newsletter),
                password: formData.password
            };

            /**
             * REPLACE WITH YOUR POST REGISTER API CALL:
             * const { data } = await apiNoToken.post("/register", payload);
             */
            console.log("Register Payload:", payload);
            toast.success("Account created successfully! Please sign in to continue.");
            navigate("/login");
        } catch (error) {
            toast.error(error?.response?.data?.message || "Registration failed. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="auth_register_page">
            {/* Standalone Brand Header with Logo */}
            <header className="standalone_auth_bar">
                <div className="sp_container auth_bar_inner">
                    <Link to="/" className="auth_brand_logo">
                        <img src="/assets/images/logo.png" alt="Star Promotional Products" />
                    </Link>
                    <Link to="/" className="back_store_link">
                        <FaArrowLeft />
                        <span>Back to Store</span>
                    </Link>
                </div>
            </header>

            <main className="register_body_section">
                <div className="sp_container">
                    {/* Page Title & Description */}
                    <motion.div
                        className="auth_page_intro"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, ease: EASE }}
                    >
                        <span className="auth_kicker">Create Account</span>
                        <h1>Register with Star Promotional Products</h1>
                        <p>
                            Create your wholesale account to shop faster, save Australian delivery addresses,
                            receive exclusive promotional offers, and track every branded order from proof to
                            dispatch.
                        </p>
                    </motion.div>

                    <motion.div
                        className="register_card_shell"
                        initial={{ opacity: 0, y: 22 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: false, amount: "some" }}
                        transition={{ duration: 0.5, ease: EASE }}
                    >
                        <form
                            className="register_form"
                            onSubmit={handleSubmit(onRegisterSubmit)}
                            noValidate
                        >
                            {/* SECTION 01: Personal Details */}
                            <div className="form_section_block">
                                <div className="section_head">
                                    <span className="step_num">01</span>
                                    <div>
                                        <h2>Personal Details</h2>
                                        <small>Fields marked with * are required</small>
                                    </div>
                                </div>

                                <div className="fields_two_col">
                                    {/* First Name (Required) */}
                                    <div className={`form_field ${errors.firstName ? "has_error" : ""}`}>
                                        <label htmlFor="regFirstName">
                                            First Name <span className="req_star">*</span>
                                        </label>
                                        <div className="input_with_icon">
                                            <FaUser className="field_icon" />
                                            <input
                                                id="regFirstName"
                                                type="text"
                                                autoComplete="given-name"
                                                placeholder="Enter your first name"
                                                aria-invalid={errors.firstName ? "true" : "false"}
                                                {...register("firstName", {
                                                    required: "First name is required.",
                                                    validate: (val) =>
                                                        val.trim().length >= 2 ||
                                                        "First name must be at least 2 characters."
                                                })}
                                            />
                                        </div>
                                        {errors.firstName && (
                                            <span className="error_msg" role="alert">
                                                <FaExclamationCircle /> {errors.firstName.message}
                                            </span>
                                        )}
                                    </div>

                                    {/* Last Name (Required) */}
                                    <div className={`form_field ${errors.lastName ? "has_error" : ""}`}>
                                        <label htmlFor="regLastName">
                                            Last Name <span className="req_star">*</span>
                                        </label>
                                        <div className="input_with_icon">
                                            <FaUser className="field_icon" />
                                            <input
                                                id="regLastName"
                                                type="text"
                                                autoComplete="family-name"
                                                placeholder="Enter your last name"
                                                aria-invalid={errors.lastName ? "true" : "false"}
                                                {...register("lastName", {
                                                    required: "Last name is required.",
                                                    validate: (val) =>
                                                        val.trim().length >= 2 ||
                                                        "Last name must be at least 2 characters."
                                                })}
                                            />
                                        </div>
                                        {errors.lastName && (
                                            <span className="error_msg" role="alert">
                                                <FaExclamationCircle /> {errors.lastName.message}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Email */}
                                <div className={`form_field ${errors.email ? "has_error" : ""}`}>
                                    <label htmlFor="regEmail">
                                        Email <span className="req_star">*</span>
                                    </label>
                                    <div className="input_with_icon">
                                        <FaEnvelope className="field_icon" />
                                        <input
                                            id="regEmail"
                                            type="email"
                                            autoComplete="email"
                                            placeholder="you@company.com.au"
                                            aria-invalid={errors.email ? "true" : "false"}
                                            {...register("email", {
                                                required: "Email address is required.",
                                                pattern: {
                                                    value: EMAIL_PATTERN,
                                                    message: "Please enter a valid email address."
                                                }
                                            })}
                                        />
                                    </div>
                                    {errors.email && (
                                        <span className="error_msg" role="alert">
                                            <FaExclamationCircle /> {errors.email.message}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* SECTION 02: Company Details */}
                            <div className="form_section_block">
                                <div className="section_head">
                                    <span className="step_num">02</span>
                                    <div>
                                        <h2>Company Details</h2>
                                        <small>Optional — helps us tailor wholesale pricing and invoices</small>
                                    </div>
                                </div>

                                <div className="form_field">
                                    <label htmlFor="regCompanyName">Company Name</label>
                                    <div className="input_with_icon">
                                        <FaBuilding className="field_icon" />
                                        <input
                                            id="regCompanyName"
                                            type="text"
                                            autoComplete="organization"
                                            placeholder="Enter your company or organisation name"
                                            {...register("companyName")}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* SECTION 03: Options */}
                            <div className="form_section_block">
                                <div className="section_head">
                                    <span className="step_num">03</span>
                                    <div>
                                        <h2>Options</h2>
                                        <small>Communication and promotional offer preferences</small>
                                    </div>
                                </div>

                                <label className="newsletter_option_card" htmlFor="regNewsletter">
                                    <input
                                        id="regNewsletter"
                                        type="checkbox"
                                        {...register("newsletter")}
                                    />
                                    <span className="opt_icon">
                                        <FaBell />
                                    </span>
                                    <div className="opt_copy">
                                        <strong>Newsletter</strong>
                                        <span>
                                            Sign up for wholesale discounts, seasonal promotional catalogues,
                                            and new product updates.
                                        </span>
                                    </div>
                                </label>
                            </div>

                            {/* SECTION 04: Your Password */}
                            <div className="form_section_block">
                                <div className="section_head">
                                    <span className="step_num">04</span>
                                    <div>
                                        <h2>Your Password</h2>
                                        <small>Use at least 6 characters for account security</small>
                                    </div>
                                </div>

                                <div className="fields_two_col">
                                    {/* Password (Required) */}
                                    <div className={`form_field ${errors.password ? "has_error" : ""}`}>
                                        <label htmlFor="regPassword">
                                            Password <span className="req_star">*</span>
                                        </label>
                                        <div className="input_with_icon">
                                            <FaLock className="field_icon" />
                                            <input
                                                id="regPassword"
                                                type={showPassword ? "text" : "password"}
                                                autoComplete="new-password"
                                                placeholder="Create a password"
                                                aria-invalid={errors.password ? "true" : "false"}
                                                {...register("password", {
                                                    required: "Password is required.",
                                                    minLength: {
                                                        value: 6,
                                                        message: "Password must be at least 6 characters."
                                                    }
                                                })}
                                            />
                                            <button
                                                type="button"
                                                className="toggle_eye_btn"
                                                onClick={() => setShowPassword((prev) => !prev)}
                                                aria-label={showPassword ? "Hide password" : "Show password"}
                                            >
                                                {showPassword ? <FaEyeSlash /> : <FaEye />}
                                            </button>
                                        </div>
                                        {errors.password && (
                                            <span className="error_msg" role="alert">
                                                <FaExclamationCircle /> {errors.password.message}
                                            </span>
                                        )}
                                    </div>

                                    {/* Confirm Password (Required) */}
                                    <div
                                        className={`form_field ${errors.confirmPassword ? "has_error" : ""
                                            }`}
                                    >
                                        <label htmlFor="regConfirmPassword">
                                            Confirm Password <span className="req_star">*</span>
                                        </label>
                                        <div className="input_with_icon">
                                            <FaLock className="field_icon" />
                                            <input
                                                id="regConfirmPassword"
                                                type={showConfirmPassword ? "text" : "password"}
                                                autoComplete="new-password"
                                                placeholder="Re-enter your password"
                                                aria-invalid={errors.confirmPassword ? "true" : "false"}
                                                {...register("confirmPassword", {
                                                    required: "Please confirm your password.",
                                                    validate: (val) =>
                                                        val === passwordValue ||
                                                        "Passwords do not match."
                                                })}
                                            />
                                            <button
                                                type="button"
                                                className="toggle_eye_btn"
                                                onClick={() => setShowConfirmPassword((prev) => !prev)}
                                                aria-label={
                                                    showConfirmPassword
                                                        ? "Hide confirm password"
                                                        : "Show confirm password"
                                                }
                                            >
                                                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                                            </button>
                                        </div>
                                        {errors.confirmPassword ? (
                                            <span className="error_msg" role="alert">
                                                <FaExclamationCircle /> {errors.confirmPassword.message}
                                            </span>
                                        ) : (
                                            passwordValue &&
                                            confirmPasswordValue === passwordValue && (
                                                <span className="match_ok_msg">
                                                    <FaCheckCircle /> Passwords match
                                                </span>
                                            )
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Submit Footer */}
                            <div className="register_submit_bar">
                                <div className="existing_account_links">
                                    <p className="existing_account_note">
                                        Already have an account? <Link to="/login">Sign in here</Link>
                                    </p>
                                    <Link to="/forgot-password" className="forgot_inline_link">
                                        Forgot Password?
                                    </Link>
                                </div>

                                <CustomButton
                                    btnType="submit"
                                    btnTitle="REGISTER"
                                    btnStyle="btn_navy_filled"
                                    btnSize="size_md"
                                    icon={<FaArrowRight />}
                                    iconPosition="right"
                                    isLoading={isSubmitting}
                                    className="register_cta_btn btn_mobile_full"
                                />
                            </div>
                        </form>
                    </motion.div>
                </div>
            </main>
        </div>
    );
}