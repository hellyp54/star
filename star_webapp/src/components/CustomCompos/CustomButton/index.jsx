// src\components\CustomCompos\CustomButton\index.jsx
import React from 'react';
import './customButton.scss';
import { motion } from "motion/react";

export default function CustomButton({
    btnStyle = 'btn_brand_100_filled',
    btnSize = 'size_md',
    btnType = 'button',
    btnTitle,
    btnClick,
    disabled = false,
    icon,
    iconPosition = 'left',
    isLoading = false,
    className = ''
}) {
    return (
        <motion.button
            className={`custom_button ${btnStyle} ${btnSize} ${className} ${isLoading ? 'btn_loading' : ''}`}
            type={btnType}
            onClick={btnClick}
            disabled={disabled || isLoading}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
        >
            <span className="shine_effect"></span>

            {isLoading && (
                <span className="spinner_wrapper">
                    <span className="spinner"></span>
                </span>
            )}

            <span className="content_wrapper" style={{ opacity: isLoading ? 0 : 1 }}>
                {icon && iconPosition === 'left' && <span className="icon_left">{icon}</span>}
                <span className="title">{btnTitle}</span>
                {icon && iconPosition === 'right' && <span className="icon_right">{icon}</span>}
            </span>
        </motion.button>
    );
};