// src\components\CustomCompos\NotFound\index.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUnlink, FaArrowLeft, FaHome, FaPhoneAlt, FaEnvelope } from 'react-icons/fa';
import CustomButton from '../CustomButton';
import './notFound.scss';

export default function NotFound(props) {
    const { navigatePath = '/' } = props;
    const navigate = useNavigate();

    const handleGoBack = () => {
        if (window.history.length > 1) {
            navigate(-1);
        } else {
            navigate(navigatePath, { replace: true });
        }
    };

    return (
        <div className="not_found_wrapper">
            <div className="not_found_card">
                <div className="brand_logo_wrapper" aria-hidden="true" onClick={() => navigate('/')}>
                    <img src='/assets/images/logo.png' alt='Logo' />
                </div>
                <div className="icon_badge">
                    <FaUnlink />
                </div>
                <h1 className="error_code">404</h1>
                <h2 className="error_title">Page or Product Not Found</h2>
                <p className="error_desc">
                    The promotional product or page you are looking for doesn’t exist, was moved, or the
                    link may be broken. Return home or contact our support team for assistance.
                </p>

                <div className="not_found_actions">
                    <CustomButton
                        btnType="button"
                        btnTitle="Go Back"
                        btnStyle="btn_white_outline"
                        btnSize="size_sm"
                        icon={<FaArrowLeft />}
                        btnClick={handleGoBack}
                        className="btn_mobile_full"
                    />
                    <CustomButton
                        btnType="button"
                        btnTitle="Back to Home"
                        btnStyle="btn_brand_100_filled"
                        btnSize="size_sm"
                        icon={<FaHome />}
                        btnClick={() => navigate(navigatePath, { replace: true })}
                        className="btn_mobile_full"
                    />
                </div>

                <div className="quick_links_section">
                    <span className="quick_links_title">Need Assistance?</span>
                    <div className="quick_links_grid">
                        <a href="tel:1300853435" className="quick_link_chip">
                            <span className="chip_icon"><FaPhoneAlt /></span>
                            <span>1300 853 435</span>
                        </a>
                        <a href="mailto:sales@starpromotions.com.au" className="quick_link_chip">
                            <span className="chip_icon"><FaEnvelope /></span>
                            <span>Email: sales@starpromotions.com.au</span>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}