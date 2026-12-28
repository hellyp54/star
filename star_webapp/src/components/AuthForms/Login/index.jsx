// src\components\AuthForms\Login\index.jsx
import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { motion } from "motion/react";
import { toast } from "react-toastify";
import {
    FaEnvelope,
    FaLock,
    FaEye,
    FaEyeSlash,
    FaUserPlus,
    FaArrowLeft,
    FaArrowRight,
    FaCheckCircle,
    FaExclamationCircle
} from "react-icons/fa";
import CustomButton from "../../CustomCompos/CustomButton";
import "./login.scss";

const EASE = [0.16, 1, 0.3, 1];
const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

export default function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmittingLogin, setIsSubmittingLogin] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors }
    } = useForm({
        mode: "onTouched",
        defaultValues: {
            email: "",
            password: "",
            rememberMe: false
        }
    });

    const onLoginSubmit = async (formData) => {
        setIsSubmittingLogin(true);
        try {
            /**
             * REPLACE WITH YOUR POST LOGIN API CALL:
             * const { data } = await apiNoToken.post("/login", {
             *   email: formData.email.trim(),
             *   password: formData.password
             * });
             * localStorage.setItem("tokenData", JSON.stringify(data.payload));
             */
            const demoTokenPayload = {
                accessToken: "demo-access-token",
                refreshToken: "demo-refresh-token",
                role: "user",
                firstName: "Sarah",
                lastName: "Mitchell",
                email: formData.email.trim()
            };
            localStorage.setItem("tokenData", JSON.stringify(demoTokenPayload));
            window.dispatchEvent(new Event("authChange"));

            toast.success("Welcome back! Logged in successfully.");
            const redirectTo = location.state?.from || "/account/profile";
            navigate(redirectTo, { replace: true });
        } catch (error) {
            toast.error(error?.response?.data?.message || "Invalid email or password.");
        } finally {
            setIsSubmittingLogin(false);
        }
    };

    return (
        <div className="auth_login_page">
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

            <main className="auth_body_section">
                <div className="sp_container">
                    {/* Page Title & Description */}
                    <motion.div
                        className="auth_page_intro"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, ease: EASE }}
                    >
                        <span className="auth_kicker">My Account</span>
                        <h1>Sign In to Star Promotional Products</h1>
                        <p>
                            Log in to your wholesale account to check order statuses, download artwork
                            proofs, manage saved Australian delivery addresses, and reorder past promotional
                            merchandise faster.
                        </p>
                    </motion.div>

                    <div className="login_split_grid">
                        {/* LEFT: Returning Customer Form */}
                        <motion.div
                            className="login_form_card"
                            initial={{ opacity: 0, y: 22 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: false, amount: "some" }}
                            transition={{ duration: 0.5, ease: EASE }}
                        >
                            <div className="card_top_title">
                                <h2>Returning Customer</h2>
                                <p>Enter your registered email address and password to sign in.</p>
                            </div>

                            <form
                                className="auth_form"
                                onSubmit={handleSubmit(onLoginSubmit)}
                                noValidate
                            >
                                {/* Email (Required) */}
                                <div className={`form_field ${errors.email ? "has_error" : ""}`}>
                                    <label htmlFor="loginEmail">
                                        Email Address <span className="req_star">*</span>
                                    </label>
                                    <div className="input_with_icon">
                                        <FaEnvelope className="field_icon" />
                                        <input
                                            id="loginEmail"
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

                                {/* Password (Required) */}
                                <div className={`form_field ${errors.password ? "has_error" : ""}`}>
                                    <label htmlFor="loginPassword">
                                        Password <span className="req_star">*</span>
                                    </label>
                                    <div className="input_with_icon">
                                        <FaLock className="field_icon" />
                                        <input
                                            id="loginPassword"
                                            type={showPassword ? "text" : "password"}
                                            autoComplete="current-password"
                                            placeholder="Enter your password"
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

                                {/* Remember Me + Forgot Password Link */}
                                <div className="login_utility_row">
                                    <label className="remember_check">
                                        <input type="checkbox" {...register("rememberMe")} />
                                        <span>Remember me</span>
                                    </label>

                                    <Link to="/forgot-password" className="forgot_pwd_btn">
                                        Forgot Password?
                                    </Link>
                                </div>

                                <CustomButton
                                    btnType="submit"
                                    btnTitle="LOG IN"
                                    btnStyle="btn_navy_filled"
                                    btnSize="size_md"
                                    icon={<FaArrowRight />}
                                    iconPosition="right"
                                    isLoading={isSubmittingLogin}
                                    className="btn_w_100 login_submit_btn"
                                />
                            </form>
                        </motion.div>

                        {/* RIGHT: New Customer Info Box */}
                        <motion.aside
                            className="new_customer_card"
                            initial={{ opacity: 0, y: 22 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: false, amount: "some" }}
                            transition={{ duration: 0.5, delay: 0.08, ease: EASE }}
                        >
                            <div className="new_customer_badge">
                                <FaUserPlus />
                                <span>Fast Account Setup</span>
                            </div>

                            <h2>New Customer</h2>
                            <p className="new_customer_desc">
                                By creating an account on our website, you will be able to shop faster, be up
                                to date on an order&apos;s status, and keep track of the orders you have
                                previously made.
                            </p>

                            <ul className="customer_perks_list">
                                <li>
                                    <FaCheckCircle />
                                    <span>Faster wholesale checkout &amp; saved shipping addresses</span>
                                </li>
                                <li>
                                    <FaCheckCircle />
                                    <span>Real-time order status &amp; artwork proof tracking</span>
                                </li>
                                <li>
                                    <FaCheckCircle />
                                    <span>Instant access to past orders for effortless reorders</span>
                                </li>
                            </ul>

                            <div className="new_customer_action">
                                <CustomButton
                                    btnType="button"
                                    btnTitle="REGISTER"
                                    btnStyle="btn_gold_filled"
                                    btnSize="size_md"
                                    icon={<FaArrowRight />}
                                    iconPosition="right"
                                    btnClick={() => navigate("/register")}
                                    className="btn_w_100"
                                />
                            </div>
                        </motion.aside>
                    </div>
                </div>
            </main>
        </div>
    );
}