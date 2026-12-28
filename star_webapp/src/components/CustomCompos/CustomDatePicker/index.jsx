// src\components\CustomCompos\CustomDatePicker\index.jsx
import React, { useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
    FaCalendarAlt,
    FaChevronLeft,
    FaChevronRight,
    FaTimes
} from "react-icons/fa";
import "./customDatePicker.scss";

const MONTHS_SHORT = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

const MONTHS_FULL = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];

/**
 * Formats a Date object into "dd/mm/yyyy"
 */
export const formatDDMMYYYY = (dateObj) => {
    if (!(dateObj instanceof Date) || Number.isNaN(dateObj.getTime())) return "";
    const dd = String(dateObj.getDate()).padStart(2, "0");
    const mm = String(dateObj.getMonth() + 1).padStart(2, "0");
    const yyyy = dateObj.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
};

/**
 * Parses "dd/mm/yyyy" (or Date / yyyy-mm-dd fallback) into a valid local Date object
 */
export const parseDDMMYYYY = (input) => {
    if (!input) return null;
    if (input instanceof Date) {
        return Number.isNaN(input.getTime()) ? null : input;
    }

    const str = String(input).trim();
    const dmyMatch = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (dmyMatch) {
        const day = Number(dmyMatch[1]);
        const month = Number(dmyMatch[2]) - 1;
        const year = Number(dmyMatch[3]);
        const parsed = new Date(year, month, day);
        if (
            parsed.getFullYear() === year &&
            parsed.getMonth() === month &&
            parsed.getDate() === day
        ) {
            return parsed;
        }
        return null;
    }

    const ymdMatch = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (ymdMatch) {
        const year = Number(ymdMatch[1]);
        const month = Number(ymdMatch[2]) - 1;
        const day = Number(ymdMatch[3]);
        const parsed = new Date(year, month, day);
        return Number.isNaN(parsed.getTime()) ? null : parsed;
    }

    return null;
};

/**
 * Compares two dd/mm/yyyy dates: returns -1 if a < b, 0 if equal, 1 if a > b, null if invalid
 */
export const compareDDMMYYYY = (a, b) => {
    const dateA = parseDDMMYYYY(a);
    const dateB = parseDDMMYYYY(b);
    if (!dateA || !dateB) return null;
    const tA = new Date(dateA.getFullYear(), dateA.getMonth(), dateA.getDate()).getTime();
    const tB = new Date(dateB.getFullYear(), dateB.getMonth(), dateB.getDate()).getTime();
    if (tA < tB) return -1;
    if (tA > tB) return 1;
    return 0;
};

export default function CustomDatePicker({
    id,
    name,
    value = "",
    onChange = () => {},
    onBlur,
    placeholder = "dd/mm/yyyy",
    minDate = null,
    maxDate = null,
    disabled = false,
    isClearable = true,
    hasError = false
}) {
    // Drill-down view mode: "day" | "month" | "year"
    const [viewMode, setViewMode] = useState("day");
    const [yearPageStart, setYearPageStart] = useState(
        () => Math.floor(new Date().getFullYear() / 12) * 12
    );

    const selectedDate = parseDDMMYYYY(value);
    const parsedMinDate = parseDDMMYYYY(minDate);
    const parsedMaxDate = parseDDMMYYYY(maxDate);

    const handleDateSelect = (dateObj) => {
        const formatted = dateObj ? formatDDMMYYYY(dateObj) : "";
        onChange(formatted, dateObj || null);
    };

    const isMonthDisabled = (year, monthIdx) => {
        if (parsedMinDate) {
            const minStart = new Date(parsedMinDate.getFullYear(), parsedMinDate.getMonth(), 1);
            const currentStart = new Date(year, monthIdx, 1);
            if (currentStart < minStart) return true;
        }
        if (parsedMaxDate) {
            const maxStart = new Date(parsedMaxDate.getFullYear(), parsedMaxDate.getMonth(), 1);
            const currentStart = new Date(year, monthIdx, 1);
            if (currentStart > maxStart) return true;
        }
        return false;
    };

    const isYearDisabled = (year) => {
        if (parsedMinDate && year < parsedMinDate.getFullYear()) return true;
        if (parsedMaxDate && year > parsedMaxDate.getFullYear()) return true;
        return false;
    };

    return (
        <div
            className={`sp_custom_datepicker ${hasError ? "has_error" : ""} ${
                disabled ? "is_disabled" : ""
            }`}
        >
            <FaCalendarAlt className="dp_prefix_icon" />

            <DatePicker
                id={id}
                name={name}
                className="sp_dp_input"
                selected={selectedDate}
                onChange={handleDateSelect}
                onBlur={onBlur}
                dateFormat="dd/MM/yyyy"
                placeholderText={placeholder}
                minDate={parsedMinDate}
                maxDate={parsedMaxDate}
                disabled={disabled}
                autoComplete="off"
                portalId="sp-datepicker-portal"
                popperPlacement="bottom-start"
                calendarClassName={`sp_dp_calendar view_mode_${viewMode}`}
                onCalendarOpen={() => {
                    const baseYear = (selectedDate || new Date()).getFullYear();
                    setYearPageStart(Math.floor(baseYear / 12) * 12);
                    setViewMode("day");
                }}
                onCalendarClose={() => setViewMode("day")}
                renderCustomHeader={({
                    date,
                    changeYear,
                    changeMonth,
                    decreaseMonth,
                    increaseMonth,
                    prevMonthButtonDisabled,
                    nextMonthButtonDisabled
                }) => {
                    const activeYear = date.getFullYear();
                    const activeMonth = date.getMonth();
                    const yearList = Array.from({ length: 12 }, (_, idx) => yearPageStart + idx);

                    return (
                        <div className="sp_dp_header_shell">
                            {/* Top Control Row */}
                            <div className="sp_dp_header_bar">
                                <button
                                    type="button"
                                    className="dp_nav_btn"
                                    disabled={viewMode === "day" && prevMonthButtonDisabled}
                                    onClick={() => {
                                        if (viewMode === "year") {
                                            setYearPageStart((prev) => prev - 12);
                                        } else if (viewMode === "month") {
                                            changeYear(activeYear - 1);
                                        } else {
                                            decreaseMonth();
                                        }
                                    }}
                                    aria-label="Previous"
                                >
                                    <FaChevronLeft />
                                </button>

                                <div className="dp_header_selectors">
                                    {viewMode === "year" ? (
                                        <span className="dp_range_label">
                                            {yearPageStart} – {yearPageStart + 11}
                                        </span>
                                    ) : (
                                        <>
                                            <button
                                                type="button"
                                                className={`dp_mode_pill ${
                                                    viewMode === "month" ? "active" : ""
                                                }`}
                                                onClick={() =>
                                                    setViewMode((prev) =>
                                                        prev === "month" ? "day" : "month"
                                                    )
                                                }
                                                title="Select month"
                                            >
                                                {MONTHS_FULL[activeMonth]}
                                            </button>

                                            <button
                                                type="button"
                                                className="dp_mode_pill year_pill"
                                                onClick={() => {
                                                    setYearPageStart(
                                                        Math.floor(activeYear / 12) * 12
                                                    );
                                                    setViewMode("year");
                                                }}
                                                title="Select year"
                                            >
                                                {activeYear}
                                            </button>
                                        </>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    className="dp_nav_btn"
                                    disabled={viewMode === "day" && nextMonthButtonDisabled}
                                    onClick={() => {
                                        if (viewMode === "year") {
                                            setYearPageStart((prev) => prev + 12);
                                        } else if (viewMode === "month") {
                                            changeYear(activeYear + 1);
                                        } else {
                                            increaseMonth();
                                        }
                                    }}
                                    aria-label="Next"
                                >
                                    <FaChevronRight />
                                </button>
                            </div>

                            {/* YEAR PICKER GRID -> Clicking a year opens all 12 months */}
                            {viewMode === "year" && (
                                <div className="sp_dp_drill_grid">
                                    <span className="drill_hint">Select a year</span>
                                    <div className="drill_cells">
                                        {yearList.map((yr) => {
                                            const disabledYr = isYearDisabled(yr);
                                            return (
                                                <button
                                                    key={yr}
                                                    type="button"
                                                    disabled={disabledYr}
                                                    className={`drill_cell ${
                                                        yr === activeYear ? "active" : ""
                                                    }`}
                                                    onClick={() => {
                                                        changeYear(yr);
                                                        setViewMode("month");
                                                    }}
                                                >
                                                    {yr}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* MONTH PICKER GRID -> Clicking a month opens that Month/Year calendar */}
                            {viewMode === "month" && (
                                <div className="sp_dp_drill_grid">
                                    <span className="drill_hint">
                                        Select a month in {activeYear}
                                    </span>
                                    <div className="drill_cells">
                                        {MONTHS_SHORT.map((mLabel, mIdx) => {
                                            const disabledMonth = isMonthDisabled(activeYear, mIdx);
                                            return (
                                                <button
                                                    key={mLabel}
                                                    type="button"
                                                    disabled={disabledMonth}
                                                    className={`drill_cell ${
                                                        mIdx === activeMonth ? "active" : ""
                                                    }`}
                                                    onClick={() => {
                                                        changeMonth(mIdx);
                                                        setViewMode("day");
                                                    }}
                                                >
                                                    {mLabel}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                }}
            />

            {isClearable && value && !disabled && (
                <button
                    type="button"
                    className="dp_clear_btn"
                    onClick={() => handleDateSelect(null)}
                    aria-label="Clear date"
                >
                    <FaTimes />
                </button>
            )}
        </div>
    );
};