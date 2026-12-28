// src\components\AuthForms\Login\AdminLogin.jsx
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
    FaUserShield,
    FaArrowLeft,
    FaArrowRight,
    FaShieldAlt,
    FaExclamationCircle
} from "react-icons/fa";
import CustomButton from "../../CustomCompos/CustomButton";
import "./login.scss";

const EASE = [0.16, 1, 0.3, 1];
const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

export default function AdminLogin() {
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
             * REPLACE WITH YOUR POST ADMIN LOGIN API CALL:
             * const { data } = await apiNoToken.post("/admin/login", {
             *   email: formData.email.trim(),
             *   password: formData.password
             * });
             * localStorage.setItem("tokenData", JSON.stringify(data.payload));
             */
            const demoAdminPayload = {
                accessToken: "demo-admin-access-token",
                refreshToken: "demo-admin-refresh-token",
                role: "admin",
                firstName: "Admin",
                lastName: "User",
                email: formData.email.trim()
            };
            localStorage.setItem("tokenData", JSON.stringify(demoAdminPayload));
            window.dispatchEvent(new Event("authChange"));

            toast.success("Admin authenticated! Redirecting to dashboard...");
            const redirectTo = location.state?.from || "/admin/dashboard";
            navigate(redirectTo, { replace: true });
        } catch (error) {
            toast.error(error?.response?.data?.message || "Invalid admin email or password.");
        } finally {
            setIsSubmittingLogin(false);
        }
    };

    return (
        <div className="auth_login_page is_admin_login">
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

            <main className="auth_body_section admin_centered_main">
                <div className="sp_container">
                    {/* Page Title & Description */}
                    <motion.div
                        className="auth_page_intro"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, ease: EASE }}
                    >
                        <span className="auth_kicker admin_kicker_pill">
                            <FaUserShield /> Admin Portal
                        </span>
                        <h1>Administrator Sign In</h1>
                        <p>
                            Sign in to manage promotional products, wholesale orders, customer quotes,
                            and Star Promotional Products storefront settings.
                        </p>
                    </motion.div>

                    {/* Centered Single Admin Login Card */}
                    <motion.div
                        className="login_form_card admin_login_card"
                        initial={{ opacity: 0, y: 22 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, ease: EASE }}
                    >
                        <div className="card_top_title admin_card_head">
                            <span className="admin_shield_badge">
                                <FaUserShield />
                            </span>
                            <div>
                                <h2>Admin Credentials</h2>
                                <p>Enter your authorized administrator email and password.</p>
                            </div>
                        </div>

                        <form
                            className="auth_form"
                            onSubmit={handleSubmit(onLoginSubmit)}
                            noValidate
                        >
                            {/* Admin Email (Required) */}
                            <div className={`form_field ${errors.email ? "has_error" : ""}`}>
                                <label htmlFor="adminEmail">
                                    Admin Email <span className="req_star">*</span>
                                </label>
                                <div className="input_with_icon">
                                    <FaEnvelope className="field_icon" />
                                    <input
                                        id="adminEmail"
                                        type="email"
                                        autoComplete="email"
                                        placeholder="admin@starpromotions.com.au"
                                        aria-invalid={errors.email ? "true" : "false"}
                                        {...register("email", {
                                            required: "Admin email address is required.",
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
                                <label htmlFor="adminPassword">
                                    Password <span className="req_star">*</span>
                                </label>
                                <div className="input_with_icon">
                                    <FaLock className="field_icon" />
                                    <input
                                        id="adminPassword"
                                        type={showPassword ? "text" : "password"}
                                        autoComplete="current-password"
                                        placeholder="Enter your admin password"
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

                            {/* Remember Me + Forgot Password */}
                            <div className="login_utility_row">
                                <label className="remember_check">
                                    <input type="checkbox" {...register("rememberMe")} />
                                    <span>Keep me signed in</span>
                                </label>

                                <Link to="/forgot-password" className="forgot_pwd_btn">
                                    Forgot Password?
                                </Link>
                            </div>

                            <CustomButton
                                btnType="submit"
                                btnTitle="SIGN IN TO ADMIN PANEL"
                                btnStyle="btn_navy_filled"
                                btnSize="size_md"
                                icon={<FaArrowRight />}
                                iconPosition="right"
                                isLoading={isSubmittingLogin}
                                className="btn_w_100 login_submit_btn"
                            />
                        </form>

                        {/* Restricted Access Footer Note (No Registration) */}
                        <div className="admin_security_footer">
                            <FaShieldAlt />
                            <span>
                                Authorized personnel only. Admin accounts are provisioned internally —
                                self-registration is disabled.
                            </span>
                        </div>
                    </motion.div>
                </div>
            </main>
        </div>
    );
};