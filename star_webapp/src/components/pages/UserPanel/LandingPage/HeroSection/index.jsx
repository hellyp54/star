// src\components\pages\UserPanel\LandingPage\HeroSection\index.jsx
import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import "./heroSection.scss";

export default function HeroSection() {
  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors, isSubmitted },
    reset,
  } = useForm({
    mode: "onSubmit",
    defaultValues: {
      logo: [],
    },
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState(null);
  const [uploadError, setUploadError] = useState("");
  const [previewUrls, setPreviewUrls] = useState([]);

  // Initialize the hidden logo field in react-hook-form
  useEffect(() => {
    register("logo");
  }, [register]);

  // Handle Image Upload to API immediately when files are selected
  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB limit
    const validFiles = files.filter((file) => file.size <= MAX_FILE_SIZE);

    if (validFiles.length < files.length) {
      setUploadError("Some files were too large. Max size is 5MB.");
    }

    if (validFiles.length === 0) return;

    setIsUploading(true);
    setUploadError("");

    const formData = new FormData();
    validFiles.forEach((file) => formData.append("images", file));

    try {
      const response = await fetch(
        "https://api.prinkoraprints.com.au/api/v1/fileUpload?purpose=product",
        {
          method: "POST",
          body: formData,
        },
      );

      if (!response.ok) throw new Error("Failed to upload image");

      const uploadRes = await response.json();

      if (uploadRes?.urls) {
        // Append new URLs to existing ones
        const currentLogos = getValues("logo") || [];
        const updatedLogos = [...currentLogos, ...uploadRes.urls];

        setValue("logo", updatedLogos);
        setPreviewUrls(updatedLogos);
      }
    } catch (error) {
      console.error("Error in file upload:", error);
      setUploadError("Error uploading logo. Please try again.");
    } finally {
      setIsUploading(false);
      // Reset the file input so the same file can be selected again if needed
      e.target.value = null;
    }
  };

  const removeImage = (indexToRemove) => {
    const currentLogos = getValues("logo") || [];
    const updatedLogos = currentLogos.filter(
      (_, index) => index !== indexToRemove,
    );
    setValue("logo", updatedLogos);
    setPreviewUrls(updatedLogos);
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setStatus(null);

    // Map checkboxes to the required "interestedIn" array format
    const interestedIn = [];
    if (data.interest_bags) interestedIn.push("Custom Bags");
    if (data.interest_drinkware) interestedIn.push("Drinkware");
    if (data.interest_headwear) interestedIn.push("Headwear");
    if (data.interest_gifthampers) interestedIn.push("Gift Hampers");

    // Construct the final payload for the createQuote API
    const payload = {
      fullName: data.fullName,
      workEmail: data.email,
      phone: data.phone,
      interestedIn: interestedIn,
      quantity: data.quantity,
      deadlineDate: data.deadline,
      company: data.company,
      logo: data.logo || [],
    };

    console.log("Form Payload:", payload);

    try {
      const response = await fetch(
        "https://api.prinkoraprints.com.au/api/v1/landingstar/createQuote",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log("Quote successfully created:", result);
      setStatus("success");

      // Reset form and UI state
      reset();
      setPreviewUrls([]);
    } catch (error) {
      console.error("Error submitting quote:", error);
      setStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="hero_banner_section">
      <div className="hero_content">
        <h4 className="festive_badge">
          🎅 CORPORATE CHRISTMAS GIFTS & GIVEAWAYS
        </h4>
        <h1 className="hero_title">
          Christmas Gifts Your Clients Will Actually Use
        </h1>
        <p className="hero_description">
          Custom-branded bags, drinkware, headwear and gift hampers for your
          clients, customers and team. Wholesale priced, with your logo,
          delivered Australia-wide.
        </p>
        <ul className="benefits_list">
          <li>Free artwork proof before production</li>
          <li>100% quality guarantee</li>
          <li>
            Order by 31<sup>st</sup> Nov, 2026 for Christmas delivery
          </li>
        </ul>
      </div>

      <div className="hero_form_container" id="quote-form">
        <form className="quote_request_form" onSubmit={handleSubmit(onSubmit)}>
          <h3>Get Your Free Christmas Quote 🎁</h3>
          <p className="form_subtitle">
            Wholesale pricing and a free artwork proof. No obligation.
          </p>

          <div className="input_grid">
            <div className="field_wrap">
              <input
                type="text"
                placeholder="Full name"
                {...register("fullName", { required: "Name is required" })}
              />
              {isSubmitted && errors.fullName && (
                <span className="error_msg">{errors.fullName.message}</span>
              )}
            </div>
            <div className="field_wrap">
              <input
                type="text"
                placeholder="Company"
                {...register("company", { required: "Company is required" })}
              />
              {isSubmitted && errors.company && (
                <span className="error_msg">{errors.company.message}</span>
              )}
            </div>
            <div className="field_wrap">
              <input
                type="email"
                placeholder="Work email"
                {...register("email", { required: "Email is required" })}
              />
              {isSubmitted && errors.email && (
                <span className="error_msg">{errors.email.message}</span>
              )}
            </div>
            <div className="field_wrap">
              <input
                type="tel"
                placeholder="Phone"
                {...register("phone", { required: "Phone is required" })}
              />
              {isSubmitted && errors.phone && (
                <span className="error_msg">{errors.phone.message}</span>
              )}
            </div>
          </div>

          <div className="interests_block">
            <p>I am interested in:</p>
            <div className="checkbox_grid">
              <label>
                <input type="checkbox" {...register("interest_bags")} /> Bags
              </label>
              <label>
                <input type="checkbox" {...register("interest_drinkware")} />{" "}
                Drinkware
              </label>
              <label>
                <input type="checkbox" {...register("interest_headwear")} />{" "}
                Headwear
              </label>
              <label>
                <input type="checkbox" {...register("interest_gifthampers")} />{" "}
                Gift Hampers
              </label>
            </div>
          </div>

          <div className="input_grid two_col">
            <div className="field_wrap">
              <select
                {...register("quantity", { required: "Quantity required" })}
              >
                <option value="">Select Quantity...</option>
                <option value="50-100">50 to 100</option>
                <option value="100-500">100 to 500</option>
                <option value="500-1000">500 to 1000</option>
                <option value="1000+">1000+</option>
              </select>
              {isSubmitted && errors.quantity && (
                <span className="error_msg">{errors.quantity.message}</span>
              )}
            </div>
            <div className="field_wrap">
              <input
                type="text"
                placeholder="Deadline Date"
                onFocus={(e) => (e.target.type = "date")}
                {...register("deadline", {
                  required: "Deadline required",
                  onBlur: (e) => {
                    if (!e.target.value) e.target.type = "text";
                  },
                })}
              />
              {isSubmitted && errors.deadline && (
                <span className="error_msg">{errors.deadline.message}</span>
              )}
            </div>
          </div>

          {/* Integrated File Upload Block with Previews */}
          <div className="file_upload_block">
            <p
              style={{
                color: "#1e293b",
                fontWeight: "600",
                marginBottom: "8px",
              }}
            >
              Upload Logo (Optional)
            </p>

            <input
              type="file"
              accept=".jpg,.jpeg,.png,.gif,.webp,.svg,.pdf"
              multiple
              onChange={handleFileUpload}
              disabled={isUploading}
            />

            {isUploading && (
              <span
                style={{
                  fontSize: "12px",
                  color: "#666",
                  marginTop: "4px",
                  display: "block",
                }}
              >
                Uploading images...
              </span>
            )}
            {uploadError && <span className="error_msg">{uploadError}</span>}

            {previewUrls.length > 0 && (
              <div className="uploaded_preview_grid">
                {previewUrls.map((url, idx) => {
                  const isPdf = url.toLowerCase().endsWith(".pdf");
                  return (
                    <div className="preview_item" key={idx}>
                      {isPdf ? (
                        <div className="pdf_placeholder">PDF</div>
                      ) : (
                        <img
                          src={"https://api.prinkoraprints.com.au" + url}
                          alt={`Uploaded ${idx}`}
                        />
                      )}
                      <button
                        type="button"
                        className="remove_preview_btn"
                        onClick={() => removeImage(idx)}
                        title="Remove image"
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="submit_quote_btn"
            disabled={isSubmitting || isUploading}
          >
            {isSubmitting ? "Submitting..." : "Get My Free Quote"}
          </button>

          {status === "success" && (
            <p
              style={{
                color: "green",
                marginTop: "15px",
                fontWeight: "600",
                textAlign: "center",
              }}
            >
              Quote requested successfully! We'll be in touch.
            </p>
          )}
          {status === "error" && (
            <p
              className="error_msg"
              style={{ textAlign: "center", marginTop: "15px" }}
            >
              Failed to submit quote. Please try again.
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
