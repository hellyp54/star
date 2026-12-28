// src\components\CustomCompos\CustomModal\index.jsx
import React, { useEffect } from "react";
import { FaTimes } from "react-icons/fa";
import "./customModal.scss";

export default function CustomModal({
    headerSizeClassName = 'medium',
    title,
    bodyContent,
    footerButtons,
    isOpen,
    onClose,
    modalSizeBig = false
}) {
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (event) => {
            if (event.key === "Escape" && typeof onClose === "function") {
                onClose();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div className={`modal_overlay ${modalSizeBig ? 'modal_size_big' : ''}`}>
            <div className={`modal_container ${headerSizeClassName}`}>

                <div className="modal_header">
                    <h4>{title}</h4>
                    <button className="close_button" onClick={onClose} type='button' aria-label="Close modal">
                        <FaTimes />
                    </button>
                </div>

                <div className="modal_body">
                    {bodyContent}
                </div>

                {footerButtons && (
                    <div className="modal_footer">
                        {footerButtons}
                    </div>
                )}
            </div>
        </div>
    );
};