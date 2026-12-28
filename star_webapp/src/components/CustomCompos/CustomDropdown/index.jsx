// src\components\CustomCompos\CustomDropdown\index.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import './customDropdown.scss';
import { FaChevronDown } from "react-icons/fa";

export default function CustomDropdown(props) {
    const {
        options = [],
        value = null,
        onSelect,
        fieldName,
        placeholder = 'Select',
        displayDataKey = null,
        overrideClassName = '',
        imgFieldName = null,
        enableSearch = false,
        openDirection = 'auto' // 'auto' | 'down' | 'up'
    } = props;

    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selected, setSelected] = useState(null);
    const [dropUp, setDropUp] = useState(false);
    const [menuCoords, setMenuCoords] = useState(null);

    const dropdownRef = useRef(null);
    const listRef = useRef(null);

    const updatePosition = useCallback(() => {
        if (!dropdownRef.current) return;

        const rect = dropdownRef.current.getBoundingClientRect();

        // Auto-close if trigger scrolls completely out of viewport
        if (rect.bottom < 0 || rect.top > window.innerHeight) {
            setIsOpen(false);
            return;
        }

        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;

        let shouldDropUp = false;
        if (openDirection === 'up') {
            shouldDropUp = true;
        } else if (openDirection === 'down') {
            shouldDropUp = false;
        } else {
            shouldDropUp = spaceBelow < 236 && spaceAbove > spaceBelow;
        }

        setDropUp(shouldDropUp);
        setMenuCoords({
            left: Math.max(8, Math.min(rect.left, window.innerWidth - rect.width - 8)),
            width: Math.min(rect.width, window.innerWidth - 16),
            top: shouldDropUp ? 'auto' : rect.bottom + 6,
            bottom: shouldDropUp ? window.innerHeight - rect.top + 6 : 'auto'
        });
    }, [openDirection]);

    const handleToggle = (e) => {
        if (enableSearch && isOpen && e.target.tagName === 'INPUT') {
            return;
        }
        e.preventDefault();
        e.stopPropagation();
        if (!isOpen) {
            updatePosition();
            setIsOpen(true);
        } else {
            setIsOpen(false);
        }
    };

    const getDisplayValue = (option) => {
        if (!option) return '';
        if (typeof option === 'object') return option[displayDataKey] || option.label || option.value;
        return option;
    };

    const filteredOptions = options?.filter((option) =>
        String(getDisplayValue(option) ?? '')
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
    );

    const handleOptionClick = (option) => {
        setSelected(option);
        setSearchTerm('');
        setIsOpen(false);
        if (onSelect) {
            onSelect(fieldName, option.value !== undefined ? option.value : option);
        }
    };

    useEffect(() => {
        const handleClickOutside = (e) => {
            const clickedInsideTrigger = dropdownRef.current?.contains(e.target);
            const clickedInsideList = listRef.current?.contains(e.target);
            if (!clickedInsideTrigger && !clickedInsideList) {
                setIsOpen(false);
            }
        };

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') setIsOpen(false);
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    useEffect(() => {
        if (!isOpen) return;

        updatePosition();
        window.addEventListener('scroll', updatePosition, true);
        window.addEventListener('resize', updatePosition);

        return () => {
            window.removeEventListener('scroll', updatePosition, true);
            window.removeEventListener('resize', updatePosition);
        };
    }, [isOpen, updatePosition]);

    useEffect(() => {
        if (value !== null && value !== undefined && value !== '') {
            const matchedOption = options.find((opt) =>
                opt.value !== undefined ? opt.value === value : opt === value
            );
            setSelected(matchedOption || value);
        } else {
            setSelected(null);
        }
    }, [value, options]);

    const renderSelected = () => {
        if (isOpen && searchTerm) {
            return <span className="search_text">{searchTerm}</span>;
        }
        if (!selected) {
            return <span className="placeholder_text">{placeholder}</span>;
        }

        const image = selected.image || selected[imgFieldName];
        const icon = selected.icon;
        const label = getDisplayValue(selected);

        return (
            <div className="selected_display">
                {image && <img src={image} alt="icon" className="dropdown_image" />}
                {icon && <span className="dropdown_icon_selected">{icon}</span>}
                <span>{label}</span>
            </div>
        );
    };

    const dropdownMenuPortal =
        isOpen && menuCoords && typeof document !== 'undefined'
            ? createPortal(
                <ul
                    ref={listRef}
                    className={`custom_dropdown_list is_portaled ${dropUp ? 'open_up' : ''} ${overrideClassName ? `${overrideClassName}_list` : ''
                        }`}
                    style={{
                        position: 'fixed',
                        top: menuCoords.top,
                        bottom: menuCoords.bottom,
                        left: menuCoords.left,
                        width: menuCoords.width
                    }}
                >
                    {filteredOptions.length > 0 ? (
                        filteredOptions.map((option, index) => {
                            const valueToShow = getDisplayValue(option);
                            const selectedDisplay = getDisplayValue(selected);
                            const isActive = valueToShow === selectedDisplay;
                            const hasIcon = option.icon;
                            const hasImage = option.image || option[imgFieldName];

                            return (
                                <li
                                    key={index}
                                    className={`dropdown_item ${isActive ? 'active' : ''}`}
                                    onClick={() => handleOptionClick(option)}
                                    title={valueToShow}
                                >
                                    {hasIcon && <span className="dropdown_icon">{option.icon}</span>}
                                    {hasImage && (
                                        <img src={hasImage} alt="icon" className="dropdown_image" />
                                    )}
                                    <span className="dropdown_text">{valueToShow}</span>
                                </li>
                            );
                        })
                    ) : (
                        <li className="dropdown_item no_result">No results found</li>
                    )}
                </ul>,
                document.body
            )
            : null;

    return (
        <div className={`custom_dropdown_wrapper ${overrideClassName}`} ref={dropdownRef}>
            <div className={`custom_dropdown_input ${isOpen ? 'is_open' : ''}`} onClick={handleToggle}>
                {enableSearch ? (
                    <>
                        <input
                            type="text"
                            placeholder=""
                            value={isOpen ? searchTerm : ''}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            readOnly={!isOpen}
                            className={`dropdown_input ${isOpen && searchTerm ? 'showText' : 'hideText'}`}
                        />
                        {(!isOpen || (isOpen && !searchTerm)) && (
                            <div className="selected_display_overlay">{renderSelected()}</div>
                        )}
                    </>
                ) : (
                    <div className="default_val_without_input_box">
                        <div className="selected_display_overlay">{renderSelected()}</div>
                    </div>
                )}
                <span className={`arrow ${isOpen ? 'open' : ''}`}>
                    <FaChevronDown />
                </span>
            </div>

            {dropdownMenuPortal}
        </div>
    );
};