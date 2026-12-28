// src\components\CustomCompos\ImageUploadCompo\index.jsx
import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { LuCloudUpload } from "react-icons/lu";
import { FaTrashAlt, FaFilePdf, FaFileCode } from "react-icons/fa";
import { apiToken, apiNoToken, getImageUrl } from "../../../api/auth";
import "./imageUploadCompo.scss";

export default function ImageUploadCompo({
    isMultipleUpload = false,
    imgType = "user",
    onChange = () => { },
    value = [],
    acceptPdf = false,
    acceptVector = false,
    useAuthToken = true,
    helperLabel = ""
}) {
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB for vector/print artwork

    const allowedExtensions = ["jpg", "jpeg", "png", "gif", "webp", "svg"];
    if (acceptPdf || acceptVector) allowedExtensions.push("pdf");
    if (acceptVector) allowedExtensions.push("ai", "eps");

    const ACCEPT_EXTENSIONS = allowedExtensions.map((ext) => `.${ext}`).join(",");

    const [uploadedImages, setUploadedImages] = useState([]);
    const [isLoader, setIsLoader] = useState(false);
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        if (!value || value.length === 0) {
            setUploadedImages([]);
        } else {
            const formatted = value.map((img) =>
                typeof img === "string" ? { url: img } : img
            );
            setUploadedImages(formatted);
        }
    }, [value]);

    const processFiles = async (rawFiles) => {
        const files = isMultipleUpload ? [...rawFiles] : [rawFiles[0]];
        const validFiles = files.filter((file) => {
            if (!file) return false;
            const fileExt = file.name.split(".").pop().toLowerCase();
            const isValidExt = allowedExtensions.includes(fileExt);

            if (!isValidExt) {
                toast.error(
                    acceptVector
                        ? "Only vector/artwork files (.ai, .eps, .pdf, .svg, .png, .jpg) are allowed."
                        : `Only JPG, PNG, GIF, WebP, SVG ${acceptPdf ? "or PDF " : ""}files are allowed.`
                );
                return false;
            }
            if (file.size > MAX_FILE_SIZE) {
                toast.error("File must be less than 10MB.");
                return false;
            }
            return true;
        });

        if (validFiles.length === 0) return;

        const formData = new FormData();
        validFiles.forEach((file) => formData.append("images", file));

        const client = useAuthToken ? apiToken : apiNoToken;

        setIsLoader(true);
        try {
            const uploadRes = await client.post(
                `/fileUpload?purpose=${imgType}`,
                formData,
                {
                    headers: { "Content-Type": "multipart/form-data" }
                }
            );

            const urls = uploadRes?.data?.urls;
            if (urls && urls.length > 0) {
                toast.success(uploadRes?.data?.message || "Artwork uploaded successfully.");
                const uploadedImageObjects = urls.map((url, index) => ({
                    url,
                    file: validFiles[index],
                    name: validFiles[index]?.name
                }));

                const newImages = isMultipleUpload
                    ? [...uploadedImages, ...uploadedImageObjects]
                    : uploadedImageObjects;

                setUploadedImages(newImages);
                onChange(newImages);
            } else {
                toast.error("No file URL returned from server.");
            }
        } catch (error) {
            console.error("File upload error:", error);
            toast.error(error.response?.data?.message || "Error uploading file.");
        } finally {
            setIsLoader(false);
        }
    };

    const handleFileChange = async (e) => {
        if (e.target.files?.length) {
            await processFiles(e.target.files);
        }
        e.target.value = null;
    };

    const handleDrop = async (e) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer?.files?.length) {
            await processFiles(e.dataTransfer.files);
        }
    };

    const handleRemoveImage = (indexToRemove) => {
        const filtered = uploadedImages.filter((_, index) => index !== indexToRemove);
        setUploadedImages(filtered);
        onChange(filtered);
    };

    return (
        <div className="image_upload_file_wrapper">
            <div
                className={`upload_container ${isDragging ? "is_dragging" : ""}`}
                onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
            >
                {isLoader ? (
                    <div className="loader_state">
                        <div className="loader_spinner" />
                        <span>Uploading file...</span>
                    </div>
                ) : (
                    <label className="upload_label">
                        <span className="upload_icon_badge">
                            <LuCloudUpload size={22} />
                        </span>
                        <div className="upload_copy">
                            <strong>
                                {helperLabel ||
                                    (acceptVector
                                        ? "Click to upload or drag & drop artwork"
                                        : `Upload ${acceptPdf ? "file" : "image"} here`)}
                            </strong>
                            <span>
                                {acceptVector
                                    ? "Supports .AI, .EPS, .PDF, .SVG, .PNG, .JPG (Max 10MB)"
                                    : acceptPdf
                                        ? "JPG, PNG, WebP, SVG or PDF (Max 10MB)"
                                        : "JPG, PNG, GIF, WebP or SVG (Max 10MB)"}
                            </span>
                        </div>
                        <input
                            type="file"
                            accept={ACCEPT_EXTENSIONS}
                            multiple={isMultipleUpload}
                            onChange={handleFileChange}
                            hidden
                        />
                    </label>
                )}
            </div>

            {uploadedImages.length > 0 && (
                <div className="image_preview_container">
                    <div className="image_grid">
                        {uploadedImages.map((img, index) => {
                            const imgUrl = img?.url || "";
                            const fileName = img?.name || img?.file?.name || imgUrl.split("/").pop() || "File";
                            const ext = fileName.split(".").pop().toLowerCase();
                            const isPdf = ext === "pdf" || img?.file?.type === "application/pdf";
                            const isVector = ["ai", "eps"].includes(ext);
                            const finalSrc = getImageUrl(imgUrl);

                            return (
                                <div className="image_box_wrapper" key={index}>
                                    {isPdf ? (
                                        <div className="file_doc_preview pdf_type">
                                            <FaFilePdf size={26} />
                                            <small title={fileName}>{fileName}</small>
                                        </div>
                                    ) : isVector ? (
                                        <div className="file_doc_preview vector_type">
                                            <FaFileCode size={26} />
                                            <small title={fileName}>{fileName}</small>
                                        </div>
                                    ) : (
                                        <img src={finalSrc} alt={fileName} />
                                    )}
                                    <button
                                        type="button"
                                        className="remove_btn"
                                        onClick={() => handleRemoveImage(index)}
                                        aria-label="Remove uploaded file"
                                    >
                                        <FaTrashAlt size={11} />
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};