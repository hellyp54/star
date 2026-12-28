// src\components\AuthForms\ForgotPassword\index.jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { motion } from "motion/react";
import { toast } from "react-toastify";
import {
    FaEnvelope,
    FaKey,
    FaArrowLeft,
    FaArrowRight,
    FaCheckCircle,
    FaExclamationCircle
} from "react-icons/fa";
import CustomButton from "../../CustomCompos/CustomButton";
import "./forgotPassword.scss";

const EASE = [0.16, 1, 0.3, 1];
const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

export default function ForgotPassword() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submittedEmail, setSubmittedEmail] = useState("");

    const {
        register,
        handleSubmit,
        formState: { errors }
    } = useForm({
        mode: "onTouched",
        defaultValues: { email: "" }
    });

    const onSubmit = async (formData) => {
        const cleanEmail = formData.email.trim();
        setIsSubmitting(true);
        try {
            /**
             * REPLACE WITH YOUR POST FORGOT PASSWORD API CALL:
             * await apiNoToken.post("/forgot-password", { email: cleanEmail });
             */
            setSubmittedEmail(cleanEmail);
            toast.success(`Password reset instructions sent to ${cleanEmail}`);
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to send reset link. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="forgot_password_page">
            {/* Standalone Brand Header */}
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

            <main className="forgot_main_area">
                <motion.div
                    className="forgot_card"
                    initial={{ opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: EASE }}
                >
                    <div className="forgot_icon_badge">
                        {submittedEmail ? <FaCheckCircle /> : <FaKey />}
                    </div>

                    {submittedEmail ? (
                        <div className="reset_success_state">
                            <span className="kicker_label">Email Sent</span>
                            <h1>Check Your Inbox</h1>
                            <p>
                                We have sent password recovery instructions to{" "}
                                <strong>{submittedEmail}</strong>. Please check your inbox and spam folder.
                            </p>

                            <div className="success_actions">
                                <CustomButton
                                    btnTitle="Back to Login"
                                    btnStyle="btn_navy_filled"
                                    btnSize="size_md"
                                    icon={<FaArrowLeft />}
                                    className="btn_w_100"
                                    btnClick={() => (window.location.href = "/login")}
                                />
                                <button
                                    type="button"
                                    className="try_another_btn"
                                    onClick={() => setSubmittedEmail("")}
                                >
                                    Try another email address
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <span className="kicker_label">Account Recovery</span>
                            <h1>Forgot Password?</h1>
                            <p className="forgot_subtitle">
                                Enter the email address associated with your account and we&apos;ll send you
                                a link to reset your password.
                            </p>

                            <form
                                className="forgot_form"
                                onSubmit={handleSubmit(onSubmit)}
                                noValidate
                            >
                                <div className={`form_field ${errors.email ? "has_error" : ""}`}>
                                    <label htmlFor="forgotEmail">
                                        Email Address <span className="req_star">*</span>
                                    </label>
                                    <div className="input_with_icon">
                                        <FaEnvelope className="field_icon" />
                                        <input
                                            id="forgotEmail"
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

                                <CustomButton
                                    btnType="submit"
                                    btnTitle="SEND RESET LINK"
                                    btnStyle="btn_navy_filled"
                                    btnSize="size_md"
                                    icon={<FaArrowRight />}
                                    iconPosition="right"
                                    isLoading={isSubmitting}
                                    className="btn_w_100"
                                />
                            </form>

                            <div className="forgot_footer_links">
                                <Link to="/login" className="back_login_link">
                                    <FaArrowLeft /> Remembered your password? <strong>Login</strong>
                                </Link>
                                <span className="register_hint">
                                    New here? <Link to="/register">Create an account</Link>
                                </span>
                            </div>
                        </>
                    )}
                </motion.div>
            </main>
        </div>
    );
}