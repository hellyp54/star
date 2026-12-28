// src\components\pages\UserPanel\InfoPages\ContactUsPage.jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { motion } from "motion/react";
import { toast } from "react-toastify";
import { FaChevronRight, FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaPaperPlane, FaExclamationCircle } from "react-icons/fa";
import CustomButton from "../../../CustomCompos/CustomButton";
import "./infoPages.scss";

const EASE = [0.16, 1, 0.3, 1];
const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

export default function ContactUsPage() {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm({
        mode: "onTouched",
        defaultValues: { name: "", email: "", enquiry: "" }
    });

    const onContactSubmit = async (formData) => {
        setIsSubmitting(true);
        try {
            /**
             * REPLACE WITH YOUR POST CONTACT API CALL:
             * await apiNoToken.post("/contact", {
             *   name: formData.name.trim(),
             *   email: formData.email.trim(),
             *   enquiry: formData.enquiry.trim()
             * });
             */
            console.log("Contact Enquiry:", formData);
            toast.success("Thank you! Your enquiry has been sent to our team.");
            reset();
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to send enquiry. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="info_page_wrapper">
            <section className="info_hero_band">
                <div className="sp_container">
                    <nav className="info_breadcrumb" aria-label="Breadcrumb">
                        <Link to="/">Home</Link>
                        <FaChevronRight />
                        <span className="current">Contact us</span>
                    </nav>
                    <motion.div
                        className="info_hero_copy"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, ease: EASE }}
                    >
                        <span className="info_kicker">
                            <FaEnvelope /> Get in Touch
                        </span>
                        <h1>Contact Us</h1>
                        <p>
                            Questions about bulk pricing, custom branding, artwork setup, or express
                            Australian dispatch? Send us an enquiry and our team will respond promptly.
                        </p>
                    </motion.div>
                </div>
            </section>

            <section className="info_body_section">
                <div className="sp_container contact_split_grid">
                    {/* Left Direct Channels */}
                    <motion.div
                        className="contact_info_panel"
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: false, amount: "some" }}
                        transition={{ duration: 0.45, ease: EASE }}
                    >
                        <a href="tel:1300853435" className="contact_channel_card">
                            <span className="ch_icon">
                                <FaPhoneAlt />
                            </span>
                            <div>
                                <span>Support Center</span>
                                <strong>1300 853 435</strong>
                            </div>
                        </a>

                        <a href="mailto:sales@starpromotions.com.au" className="contact_channel_card">
                            <span className="ch_icon">
                                <FaEnvelope />
                            </span>
                            <div>
                                <span>Sales &amp; Artwork</span>
                                <strong>sales@starpromotions.com.au</strong>
                            </div>
                        </a>

                        <div className="contact_channel_card">
                            <span className="ch_icon">
                                <FaMapMarkerAlt />
                            </span>
                            <div>
                                <span>Service Coverage</span>
                                <strong>Australia-Wide Delivery</strong>
                            </div>
                        </div>
                    </motion.div>

                    {/* Right Contact Form */}
                    <motion.div
                        className="info_card"
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: false, amount: "some" }}
                        transition={{ duration: 0.45, delay: 0.08, ease: EASE }}
                    >
                        <div className="card_section_head">
                            <div className="head_left">
                                <span className="head_icon">
                                    <FaPaperPlane />
                                </span>
                                <div>
                                    <h2>Send Us an Enquiry</h2>
                                    <small>We typically reply within 1 business day</small>
                                </div>
                            </div>
                        </div>

                        <form
                            className="contact_form"
                            onSubmit={handleSubmit(onContactSubmit)}
                            noValidate
                        >
                            <div className={`form_field ${errors.name ? "has_error" : ""}`}>
                                <label htmlFor="contactName">
                                    Your Name <span className="req">*</span>
                                </label>
                                <input
                                    id="contactName"
                                    type="text"
                                    placeholder="Enter your full name"
                                    {...register("name", {
                                        required: "Your name is required.",
                                        validate: (v) =>
                                            v.trim().length >= 2 || "Please enter at least 2 characters."
                                    })}
                                />
                                {errors.name && (
                                    <span className="err_msg" role="alert">
                                        <FaExclamationCircle /> {errors.name.message}
                                    </span>
                                )}
                            </div>

                            <div className={`form_field ${errors.email ? "has_error" : ""}`}>
                                <label htmlFor="contactEmail">
                                    Your Email <span className="req">*</span>
                                </label>
                                <input
                                    id="contactEmail"
                                    type="email"
                                    placeholder="you@company.com.au"
                                    {...register("email", {
                                        required: "Email address is required.",
                                        pattern: {
                                            value: EMAIL_PATTERN,
                                            message: "Please enter a valid email address."
                                        }
                                    })}
                                />
                                {errors.email && (
                                    <span className="err_msg" role="alert">
                                        <FaExclamationCircle /> {errors.email.message}
                                    </span>
                                )}
                            </div>

                            <div className={`form_field ${errors.enquiry ? "has_error" : ""}`}>
                                <label htmlFor="contactEnquiry">
                                    Enquiry <span className="req">*</span>
                                </label>
                                <textarea
                                    id="contactEnquiry"
                                    rows={5}
                                    placeholder="Tell us about the products, quantity, branding, or deadline you have in mind..."
                                    {...register("enquiry", {
                                        required: "Please enter your enquiry.",
                                        minLength: {
                                            value: 10,
                                            message: "Enquiry must be at least 10 characters."
                                        }
                                    })}
                                />
                                {errors.enquiry && (
                                    <span className="err_msg" role="alert">
                                        <FaExclamationCircle /> {errors.enquiry.message}
                                    </span>
                                )}
                            </div>

                            <CustomButton
                                btnType="submit"
                                btnTitle="SUBMIT ENQUIRY"
                                btnStyle="btn_navy_filled"
                                btnSize="size_md"
                                icon={<FaPaperPlane />}
                                isLoading={isSubmitting}
                                className="btn_mobile_full"
                            />
                        </form>
                    </motion.div>
                </div>
            </section>
        </div>
    );
};