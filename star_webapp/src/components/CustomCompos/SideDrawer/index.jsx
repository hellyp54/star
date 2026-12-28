// src\components\CustomCompos\SideDrawer\index.jsx
import React, { useEffect } from 'react';
import { FaTimes } from 'react-icons/fa';
import './sideDrawer.scss';

export default function SideDrawer({
    isOpen,
    onClose,
    title,
    children,
    position = 'right'
}) {
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    return (
        <>
            <div
                className={`drawer_backdrop ${isOpen ? 'show' : ''}`}
                onClick={onClose}
                aria-hidden="true"
            />
            <aside
                className={`side_drawer_wrapper drawer_${position} ${isOpen ? 'open' : ''}`}
                aria-hidden={!isOpen}
            >
                <div className="drawer_header">
                    <h4>{title}</h4>
                    <button
                        type="button"
                        className="close_icon_btn"
                        onClick={onClose}
                        aria-label="Close drawer"
                    >
                        <FaTimes />
                    </button>
                </div>
                <div className="drawer_content">
                    {children}
                </div>
            </aside>
        </>
    );
};