// src\components\CustomCompos\Loader\index.jsx
import React from 'react';
import { FaStar } from 'react-icons/fa';
import './loader.scss';

export default function Loader({ text = 'Loading Star Promotional Products...' }) {
    return (
        <div className="loader_overlay" role="status" aria-live="polite">
            <div className="loader_card">
                <div className="spinner_ring">
                    <div className="ring_outer"></div>
                    <div className="ring_inner"></div>
                    {/* <span className="brand_logo_loader" aria-hidden="true">
                        <FaStar />
                    </span> */}
                    <div className="brand_logo_wrapper" aria-hidden="true">
                        <img src='/assets/images/logo.png' alt='Logo' />
                    </div>
                </div>
                {text && <p className="loader_text">{text}</p>}
            </div>
        </div>
    );
}