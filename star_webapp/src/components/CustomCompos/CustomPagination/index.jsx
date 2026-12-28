// src\components\CustomCompos\CustomPagination\index.jsx
import React from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import CustomDropdown from '../CustomDropdown';
import './customPagination.scss';

export default function CustomPagination({
    totalRows,
    currentPage = 1,
    rowsPerPage = 10,
    onPageChange,
    onRowsPerPageChange,
    rowsPerPageOptions = [10, 20, 50, 100],
    minRowsToShow = null // If passed (e.g. 6), pagination only renders when totalRows > minRowsToShow
}) {
    const safeCurrentPage = Number(currentPage) || 1;
    const safeTotalRows = Number(totalRows) || 0;
    const activeRowsPerPage = rowsPerPageOptions.includes(Number(rowsPerPage))
        ? Number(rowsPerPage)
        : rowsPerPageOptions[0];

    // Parent-controlled threshold: hide pagination if totalRows doesn't exceed minRowsToShow
    if (minRowsToShow !== null && safeTotalRows <= Number(minRowsToShow)) {
        return null;
    }

    const totalPages = Math.ceil(safeTotalRows / activeRowsPerPage);
    const start = safeTotalRows === 0 ? 0 : (safeCurrentPage - 1) * activeRowsPerPage + 1;
    const end = Math.min(safeCurrentPage * activeRowsPerPage, safeTotalRows);

    const getPageNumbers = () => {
        const pages = [];
        for (let i = 1; i <= totalPages; i++) {
            if (i === 1 || i === totalPages || Math.abs(i - safeCurrentPage) <= 1) {
                pages.push(i);
            }
        }
        const withEllipsis = [];
        let prev = null;
        for (const page of pages) {
            if (prev && page - prev > 1) {
                withEllipsis.push('...');
            }
            withEllipsis.push(page);
            prev = page;
        }
        return withEllipsis;
    };

    const dropdownOptions = rowsPerPageOptions.map(opt => ({
        label: `${opt}/Page`,
        value: Number(opt)
    }));

    return (
        <div className="custom_pagination">
            <span className="footer_text">
                Showing {start} to {end} of {safeTotalRows} Entries
            </span>

            <div className="pagination_buttons">
                <button
                    type="button"
                    disabled={safeCurrentPage === 1}
                    onClick={() => onPageChange(safeCurrentPage - 1)}
                    className="pagination_arrow"
                >
                    <FaChevronLeft />
                </button>

                {getPageNumbers().map((page, index) => (
                    <button
                        type="button"
                        key={index}
                        className={`page_btn ${page === safeCurrentPage ? 'active' : ''} ${page === '...' ? 'ellipsis' : ''}`}
                        onClick={() => page !== '...' && onPageChange(page)}
                        disabled={page === '...'}
                    >
                        {page}
                    </button>
                ))}

                <button
                    type="button"
                    disabled={safeCurrentPage === totalPages || totalPages === 0}
                    onClick={() => onPageChange(safeCurrentPage + 1)}
                    className="pagination_arrow"
                >
                    <FaChevronRight />
                </button>
            </div>

            <div className="rows_per_page_dropdown">
                <CustomDropdown
                    options={dropdownOptions}
                    value={activeRowsPerPage}
                    fieldName="rowsPerPage"
                    onSelect={(fieldName, val) => {
                        if (onRowsPerPageChange) onRowsPerPageChange(Number(val));
                    }}
                />
            </div>
        </div>
    );
};