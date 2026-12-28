{/*
// Equal 2 columns
<ReusableCRUD formCols={2} viewCols={2} ... />
// Wider left (62%), smaller right (38%) — e.g. Title + Code or Description + Avatar
<ReusableCRUD formCols="2-wide-left" viewCols="2-wide-left" ... />
// Smaller left (38%), wider right (62%) — e.g. Avatar + Bio
<ReusableCRUD formCols="2-wide-right" viewCols="2-wide-right" ... />
// 3 columns
<ReusableCRUD formCols={3} viewCols={3} ... />    
*/}
// src\components\CustomCompos\ReusableCRUD\index.jsx
import React, { useState, useEffect, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import { motion } from "motion/react";
import { toast } from "react-toastify";
import {
    FaPlus,
    FaSearch,
    FaEye,
    FaEdit,
    FaTrashAlt,
    FaExclamationCircle,
    FaInbox,
    FaTimes
} from "react-icons/fa";
import CustomButton from "../CustomButton";
import CustomDropdown from "../CustomDropdown";
import CustomModal from "../CustomModal";
import CustomPagination from "../CustomPagination";
import CustomDatePicker, { compareDDMMYYYY, parseDDMMYYYY } from "../CustomDatePicker";
import Loader from "../Loader";
import "./reusableCRUD.scss";

const EASE = [0.16, 1, 0.3, 1];

const normalizeFieldValue = (field, rawVal) => {
    if (field.type === "custom") {
        return typeof field.normalize === "function" ? field.normalize(rawVal) : rawVal;
    }
    if (field.type === "checkbox") return Boolean(rawVal);
    if (field.type === "number") {
        if (rawVal === "" || rawVal === null || rawVal === undefined) return "";
        const num = Number(rawVal);
        return Number.isNaN(num) ? "" : num;
    }
    const str = rawVal === null || rawVal === undefined ? "" : String(rawVal).trim();
    return field.uppercase ? str.toUpperCase() : str;
};

const areValuesEqual = (a, b) => {
    if (a === b) return true;
    if (typeof a === "object" && typeof b === "object" && a !== null && b !== null) {
        try {
            return JSON.stringify(a) === JSON.stringify(b);
        } catch {
            return false;
        }
    }
    return false;
};

const getSpanClass = (colSpan, fullWidth) => {
    if (fullWidth || colSpan === "full") return "span_full";
    if (colSpan === 2) return "span_2";
    if (colSpan === 3) return "span_3";
    return "";
};

const getColumnStyle = (col) => {
    if (!col?.minWidth && !col?.width) return undefined;
    const style = {};
    if (col.minWidth) {
        style.minWidth = typeof col.minWidth === "number" ? `${col.minWidth}px` : col.minWidth;
    }
    if (col.width) {
        style.width = typeof col.width === "number" ? `${col.width}px` : col.width;
    }
    return style;
};

export default function ReusableCRUD({
    entityName = "Item",
    entityPlural = "Items",
    subtitle = "",
    items = [],
    isLoading = false,
    columns = [],
    formFields = [],
    viewFields = [],
    formCols = 2, // 1 | 2 | "2-wide-left" | "2-wide-right" | 3
    viewCols = 2, // 1 | 2 | "2-wide-left" | "2-wide-right" | 3
    showSrNo = true,
    allowAdd = true,
    allowEdit = true,
    allowView = true,
    allowDelete = true,
    statusFilterOptions = [],
    statusKey = "status",
    searchKeys = [],
    externalSearch = "",
    idKey = "id",
    defaultRowsPerPage = 8,
    rowsPerPageOptions = [5, 8, 16, 32],
    getItemLabel = (item) => item?.title || item?.name || `#${item?.id}`,
    onAdd,
    onEdit,
    onDelete
}) {
    const [localSearch, setLocalSearch] = useState("");
    const [activeStatus, setActiveStatus] = useState("All");
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(defaultRowsPerPage);

    // Modal states
    const [formMode, setFormMode] = useState(null); // "add" | "edit" | null
    const [editingItem, setEditingItem] = useState(null);
    const [originalNormalized, setOriginalNormalized] = useState({});
    const [viewingItem, setViewingItem] = useState(null);
    const [deletingItem, setDeletingItem] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const buildDefaultValues = (record = null) => {
        const defaults = {};
        formFields.forEach((field) => {
            if (record && record[field.name] !== undefined && record[field.name] !== null) {
                defaults[field.name] =
                    typeof record[field.name] === "object"
                        ? JSON.parse(JSON.stringify(record[field.name]))
                        : record[field.name];
            } else if (field.defaultValue !== undefined) {
                defaults[field.name] =
                    typeof field.defaultValue === "object" && field.defaultValue !== null
                        ? JSON.parse(JSON.stringify(field.defaultValue))
                        : field.defaultValue;
            } else if (field.type === "checkbox") {
                defaults[field.name] = false;
            } else {
                defaults[field.name] = "";
            }
        });
        return defaults;
    };

    const {
        register,
        handleSubmit,
        control,
        reset,
        watch,
        trigger,
        getValues,
        setValue,
        formState: { errors }
    } = useForm({
        mode: "onTouched",
        defaultValues: buildDefaultValues(null)
    });

    const watchedFormValues = watch();

    useEffect(() => {
        setCurrentPage(1);
    }, [localSearch, externalSearch, activeStatus]);

    const filteredItems = useMemo(() => {
        const query = (localSearch || externalSearch || "").trim().toLowerCase();
        return items.filter((item) => {
            const matchesStatus =
                activeStatus === "All" ||
                String(item?.[statusKey] || "").toLowerCase() === activeStatus.toLowerCase();

            if (!matchesStatus) return false;
            if (!query) return true;

            const keysToCheck =
                searchKeys.length > 0 ? searchKeys : columns.map((c) => c.key);

            return keysToCheck.some((k) =>
                String(item?.[k] ?? "")
                    .toLowerCase()
                    .includes(query)
            );
        });
    }, [items, localSearch, externalSearch, activeStatus, statusKey, searchKeys, columns]);

    useEffect(() => {
        const maxPage = Math.max(1, Math.ceil(filteredItems.length / rowsPerPage));
        if (currentPage > maxPage) setCurrentPage(maxPage);
    }, [filteredItems.length, rowsPerPage, currentPage]);

    const paginatedItems = useMemo(() => {
        const start = (currentPage - 1) * rowsPerPage;
        return filteredItems.slice(start, start + rowsPerPage);
    }, [filteredItems, currentPage, rowsPerPage]);

    const handleOpenAdd = () => {
        if (!allowAdd) return;
        const defaults = buildDefaultValues(null);
        setEditingItem(null);
        setOriginalNormalized({});
        setFormMode("add");
        reset(defaults);
    };

    const handleOpenEdit = (item) => {
        if (!allowEdit) return;
        const defaults = buildDefaultValues(item);
        const normalizedOrig = {};
        formFields.forEach((field) => {
            normalizedOrig[field.name] = normalizeFieldValue(field, defaults[field.name]);
        });
        setEditingItem(item);
        setOriginalNormalized(normalizedOrig);
        setFormMode("edit");
        reset(defaults);
    };

    const handleCloseFormModal = () => {
        setFormMode(null);
        setEditingItem(null);
        setOriginalNormalized({});
    };

    const onFormSubmit = async (rawValues) => {
        const normalizedCurrent = {};
        formFields.forEach((field) => {
            normalizedCurrent[field.name] = normalizeFieldValue(field, rawValues[field.name]);
        });

        setIsSubmitting(true);
        try {
            if (formMode === "add" && allowAdd) {
                if (onAdd) await onAdd(normalizedCurrent);
                handleCloseFormModal();
            } else if (formMode === "edit" && allowEdit && editingItem) {
                const changedPayload = {};
                formFields.forEach((field) => {
                    if (field.disabled) return;
                    const prevVal = originalNormalized[field.name];
                    const nextVal = normalizedCurrent[field.name];
                    if (!areValuesEqual(prevVal, nextVal)) {
                        changedPayload[field.name] = nextVal;
                    }
                });

                if (Object.keys(changedPayload).length === 0) {
                    toast.info("No changes made. Edit at least one field to update.");
                    return;
                }

                if (onEdit) {
                    await onEdit(editingItem[idKey], changedPayload, normalizedCurrent);
                }
                handleCloseFormModal();
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deletingItem || !allowDelete) return;
        setIsSubmitting(true);
        try {
            if (onDelete) await onDelete(deletingItem);
            setDeletingItem(null);
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderFormField = (field) => {
        const fieldError = errors[field.name];
        const isDisabled = Boolean(field.disabled);
        const rules = isDisabled
            ? {}
            : {
                ...(field.required
                    ? {
                        required:
                            typeof field.required === "string"
                                ? field.required
                                : `${field.label} is required.`
                    }
                    : {}),
                ...(field.validation || {})
            };

        if (!isDisabled && field.type === "date") {
            const existingValidate = rules.validate;
            rules.validate = (val) => {
                if (val && !parseDDMMYYYY(val)) {
                    return "Enter a valid date in dd/mm/yyyy format.";
                }
                if (val && field.minDateField) {
                    const minVal = getValues(field.minDateField);
                    if (minVal && compareDDMMYYYY(val, minVal) === -1) {
                        const refField = formFields.find((f) => f.name === field.minDateField);
                        return `${field.label} cannot be earlier than ${refField?.label || field.minDateField
                            }.`;
                    }
                }
                if (val && field.maxDateField) {
                    const maxVal = getValues(field.maxDateField);
                    if (maxVal && compareDDMMYYYY(val, maxVal) === 1) {
                        const refField = formFields.find((f) => f.name === field.maxDateField);
                        return `${field.label} cannot be after ${refField?.label || field.maxDateField
                            }.`;
                    }
                }
                if (typeof existingValidate === "function") {
                    const baseRes = existingValidate(val);
                    if (baseRes !== true) return baseRes;
                }
                if (typeof field.customValidate === "function") {
                    return field.customValidate(val, getValues());
                }
                return true;
            };
        } else if (!isDisabled && typeof field.customValidate === "function") {
            const existingValidate = rules.validate;
            rules.validate = (val) => {
                if (typeof existingValidate === "function") {
                    const baseRes = existingValidate(val);
                    if (baseRes !== true) return baseRes;
                }
                return field.customValidate(val, getValues());
            };
        }

        const spanCls = getSpanClass(field.colSpan, field.fullWidth);

        return (
            <div
                key={field.name}
                className={`crud_form_field ${spanCls} ${fieldError ? "has_error" : ""} ${isDisabled ? "is_readonly_field" : ""
                    }`}
            >
                {field.type !== "checkbox" && (
                    <label htmlFor={`crud_${field.name}`}>
                        {field.label}
                        {field.required && !isDisabled && <span className="req_star"> *</span>}
                    </label>
                )}

                {field.type === "custom" && typeof field.render === "function" ? (
                    <Controller
                        name={field.name}
                        control={control}
                        rules={rules}
                        render={({ field: ctrlField }) =>
                            field.render({
                                value: ctrlField.value,
                                onChange: ctrlField.onChange,
                                onBlur: ctrlField.onBlur,
                                error: fieldError,
                                disabled: isDisabled,
                                values: watchedFormValues,
                                setValue
                            })
                        }
                    />
                ) : field.type === "select" ? (
                    isDisabled ? (
                        <input
                            id={`crud_${field.name}`}
                            type="text"
                            disabled
                            value={watchedFormValues?.[field.name] ?? ""}
                            readOnly
                        />
                    ) : (
                        <Controller
                            name={field.name}
                            control={control}
                            rules={rules}
                            render={({ field: ctrlField }) => {
                                const resolvedOptions =
                                    typeof field.options === "function"
                                        ? field.options(watchedFormValues)
                                        : field.options || [];
                                return (
                                    <CustomDropdown
                                        options={resolvedOptions}
                                        value={ctrlField.value}
                                        fieldName={field.name}
                                        placeholder={field.placeholder || `Select ${field.label}`}
                                        onSelect={(_, val) => {
                                            ctrlField.onChange(val);
                                            if (typeof field.onAfterChange === "function") {
                                                field.onAfterChange(val, setValue, getValues());
                                            }
                                        }}
                                    />
                                );
                            }}
                        />
                    )
                ) : field.type === "date" ? (
                    <Controller
                        name={field.name}
                        control={control}
                        rules={rules}
                        render={({ field: ctrlField }) => {
                            const resolvedMinDate = field.minDateField
                                ? watchedFormValues?.[field.minDateField] || field.minDate
                                : field.minDate;
                            const resolvedMaxDate = field.maxDateField
                                ? watchedFormValues?.[field.maxDateField] || field.maxDate
                                : field.maxDate;

                            return (
                                <CustomDatePicker
                                    id={`crud_${field.name}`}
                                    name={field.name}
                                    value={ctrlField.value}
                                    placeholder={field.placeholder || "dd/mm/yyyy"}
                                    minDate={resolvedMinDate}
                                    maxDate={resolvedMaxDate}
                                    disabled={isDisabled}
                                    hasError={Boolean(fieldError)}
                                    onBlur={ctrlField.onBlur}
                                    onChange={(formattedDate) => {
                                        ctrlField.onChange(formattedDate);
                                        if (field.minDateField) trigger(field.minDateField);
                                        if (field.maxDateField) trigger(field.maxDateField);
                                    }}
                                />
                            );
                        }}
                    />
                ) : field.type === "textarea" ? (
                    <textarea
                        id={`crud_${field.name}`}
                        rows={field.rows || 3}
                        disabled={isDisabled}
                        placeholder={field.placeholder || ""}
                        aria-invalid={fieldError ? "true" : "false"}
                        {...register(field.name, rules)}
                    />
                ) : field.type === "checkbox" ? (
                    <label className="crud_checkbox_label" htmlFor={`crud_${field.name}`}>
                        <input
                            id={`crud_${field.name}`}
                            type="checkbox"
                            disabled={isDisabled}
                            {...register(field.name, rules)}
                        />
                        <span>
                            {field.label}
                            {field.required && !isDisabled && <span className="req_star"> *</span>}
                        </span>
                    </label>
                ) : (
                    <input
                        id={`crud_${field.name}`}
                        type={field.type || "text"}
                        step={field.step}
                        min={field.min}
                        max={field.max}
                        disabled={isDisabled}
                        placeholder={field.placeholder || ""}
                        aria-invalid={fieldError ? "true" : "false"}
                        {...register(field.name, rules)}
                    />
                )}

                {field.hint && !fieldError && <small className="field_hint">{field.hint}</small>}

                {fieldError && (
                    <span className="field_error_msg" role="alert">
                        <FaExclamationCircle /> {fieldError.message}
                    </span>
                )}
            </div>
        );
    };

    const resolvedViewFields =
        viewFields.length > 0
            ? viewFields
            : columns.map((col) => ({
                key: col.key,
                label: col.label,
                render: col.render
            }));

    const resolveColsClass = (colsProp) => {
        if (colsProp === 1 || colsProp === "1") return "cols_1";
        if (colsProp === 3 || colsProp === "3") return "cols_3";
        if (colsProp === "2-wide-left") return "cols_2_wide_left";
        if (colsProp === "2-wide-right") return "cols_2_wide_right";
        return "cols_2";
    };

    const formColsClass = resolveColsClass(formCols);
    const viewColsClass = resolveColsClass(viewCols);
    const hasAnyRowAction = allowView || allowEdit || allowDelete;

    return (
        <div className="reusable_crud_wrapper">
            {/* Single Clean Page Title & Optional Add Action */}
            <motion.div
                className="crud_top_bar"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, ease: EASE }}
            >
                <div className="crud_heading_col">
                    <h1>{entityPlural} Management</h1>
                    {subtitle && <p>{subtitle}</p>}
                </div>

                {allowAdd && (
                    <CustomButton
                        btnTitle={`Add New ${entityName}`}
                        btnStyle="btn_navy_filled"
                        btnSize="size_sm"
                        icon={<FaPlus />}
                        btnClick={handleOpenAdd}
                        className="btn_mobile_full"
                    />
                )}
            </motion.div>

            {/* Filter & Search Toolbar */}
            <div className="crud_toolbar_card">
                <div className="crud_search_box">
                    <FaSearch className="s_ico" />
                    <input
                        type="text"
                        placeholder={`Search ${entityPlural.toLowerCase()}...`}
                        value={localSearch}
                        onChange={(e) => setLocalSearch(e.target.value)}
                    />
                    {localSearch && (
                        <button
                            type="button"
                            className="clear_btn"
                            onClick={() => setLocalSearch("")}
                            aria-label="Clear search"
                        >
                            <FaTimes />
                        </button>
                    )}
                </div>

                {statusFilterOptions.length > 0 && (
                    <div className="crud_status_pills">
                        {statusFilterOptions.map((opt) => {
                            const val = typeof opt === "string" ? opt : opt.value;
                            const lbl = typeof opt === "string" ? opt : opt.label;
                            return (
                                <button
                                    key={val}
                                    type="button"
                                    className={`status_pill_btn ${activeStatus === val ? "active" : ""
                                        }`}
                                    onClick={() => setActiveStatus(val)}
                                >
                                    {lbl}
                                </button>
                            );
                        })}
                    </div>
                )}

                <span className="crud_count_badge">
                    <strong>{filteredItems.length}</strong>{" "}
                    {filteredItems.length === 1 ? entityName : entityPlural}
                </span>
            </div>

            {/* Main Data Area */}
            {isLoading ? (
                <Loader text={`Loading ${entityPlural.toLowerCase()}...`} />
            ) : paginatedItems.length > 0 ? (
                <>
                    {/* Desktop Table View (> 991px) with Horizontal Scroll & Sticky Actions Column */}
                    <div className="crud_table_card">
                        <div className="crud_table_scroll">
                            <table className="crud_data_table">
                                <thead>
                                    <tr>
                                        {showSrNo && <th className="sr_col">Sr. No.</th>}
                                        {columns.map((col) => (
                                            <th
                                                key={col.key}
                                                style={getColumnStyle(col)}
                                                className={`${col.align === "right" ? "align_right" : ""
                                                    } ${col.className || ""}`.trim()}
                                            >
                                                {col.label}
                                            </th>
                                        ))}
                                        {hasAnyRowAction && (
                                            <th className="align_right sticky_actions_col">
                                                Actions
                                            </th>
                                        )}
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedItems.map((item, idx) => {
                                        const srNo = (currentPage - 1) * rowsPerPage + idx + 1;
                                        return (
                                            <tr key={item[idKey]}>
                                                {showSrNo && (
                                                    <td className="sr_col">
                                                        <span className="sr_no_chip">
                                                            {String(srNo).padStart(2, "0")}
                                                        </span>
                                                    </td>
                                                )}
                                                {columns.map((col) => (
                                                    <td
                                                        key={col.key}
                                                        style={getColumnStyle(col)}
                                                        className={`${col.align === "right"
                                                                ? "align_right"
                                                                : ""
                                                            } ${col.className || ""}`.trim()}
                                                    >
                                                        {col.render
                                                            ? col.render(item[col.key], item, srNo)
                                                            : item[col.key] ?? "—"}
                                                    </td>
                                                ))}
                                                {hasAnyRowAction && (
                                                    <td className="align_right sticky_actions_col">
                                                        <div className="crud_row_actions">
                                                            {allowView && (
                                                                <button
                                                                    type="button"
                                                                    className="act_btn view_btn"
                                                                    onClick={() =>
                                                                        setViewingItem(item)
                                                                    }
                                                                    title={`View ${entityName}`}
                                                                    aria-label={`View ${getItemLabel(
                                                                        item
                                                                    )}`}
                                                                >
                                                                    <FaEye />
                                                                </button>
                                                            )}
                                                            {allowEdit && (
                                                                <button
                                                                    type="button"
                                                                    className="act_btn edit_btn"
                                                                    onClick={() =>
                                                                        handleOpenEdit(item)
                                                                    }
                                                                    title={`Update ${entityName}`}
                                                                    aria-label={`Update ${getItemLabel(
                                                                        item
                                                                    )}`}
                                                                >
                                                                    <FaEdit />
                                                                </button>
                                                            )}
                                                            {allowDelete && (
                                                                <button
                                                                    type="button"
                                                                    className="act_btn del_btn"
                                                                    onClick={() =>
                                                                        setDeletingItem(item)
                                                                    }
                                                                    title={`Delete ${entityName}`}
                                                                    aria-label={`Delete ${getItemLabel(
                                                                        item
                                                                    )}`}
                                                                >
                                                                    <FaTrashAlt />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                )}
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Responsive Card View (<= 991px) */}
                    <div className="crud_mobile_cards">
                        {paginatedItems.map((item, idx) => {
                            const srNo = (currentPage - 1) * rowsPerPage + idx + 1;
                            return (
                                <article key={item[idKey]} className="crud_mobile_card">
                                    {showSrNo && (
                                        <div className="mobile_card_sr_bar">
                                            <span className="sr_no_chip">
                                                #{String(srNo).padStart(2, "0")}
                                            </span>
                                            <strong className="sr_item_title">
                                                {getItemLabel(item)}
                                            </strong>
                                        </div>
                                    )}

                                    <div className="mobile_card_fields">
                                        {columns.map((col) => (
                                            <div key={col.key} className="m_field_row">
                                                <span className="m_lbl">{col.label}</span>
                                                <div className="m_val">
                                                    {col.render
                                                        ? col.render(item[col.key], item, srNo)
                                                        : item[col.key] ?? "—"}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {hasAnyRowAction && (
                                        <div className="mobile_card_actions">
                                            {allowView && (
                                                <button
                                                    type="button"
                                                    className="m_act_btn view_btn"
                                                    onClick={() => setViewingItem(item)}
                                                >
                                                    <FaEye /> View
                                                </button>
                                            )}
                                            {allowEdit && (
                                                <button
                                                    type="button"
                                                    className="m_act_btn edit_btn"
                                                    onClick={() => handleOpenEdit(item)}
                                                >
                                                    <FaEdit /> Update
                                                </button>
                                            )}
                                            {allowDelete && (
                                                <button
                                                    type="button"
                                                    className="m_act_btn del_btn"
                                                    onClick={() => setDeletingItem(item)}
                                                >
                                                    <FaTrashAlt /> Delete
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </article>
                            );
                        })}
                    </div>

                    {/* Always-Ready CustomPagination */}
                    <div className="crud_pagination_wrap">
                        <CustomPagination
                            totalRows={filteredItems.length}
                            currentPage={currentPage}
                            rowsPerPage={rowsPerPage}
                            rowsPerPageOptions={rowsPerPageOptions}
                            minRowsToShow={1}
                            onPageChange={(p) => {
                                setCurrentPage(p);
                                window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            onRowsPerPageChange={(size) => {
                                setRowsPerPage(size);
                                setCurrentPage(1);
                            }}
                        />
                    </div>
                </>
            ) : (
                <div className="crud_empty_state">
                    <span className="empty_ico">
                        <FaInbox />
                    </span>
                    <h3>No {entityPlural.toLowerCase()} found</h3>
                    <p>
                        {allowAdd
                            ? `Try adjusting your search or filter, or add a new ${entityName.toLowerCase()}.`
                            : "Try adjusting your search or status filter to view records."}
                    </p>
                    {allowAdd && (
                        <CustomButton
                            btnTitle={`Add New ${entityName}`}
                            btnStyle="btn_navy_filled"
                            btnSize="size_sm"
                            icon={<FaPlus />}
                            btnClick={handleOpenAdd}
                        />
                    )}
                </div>
            )}

            {/* ================= ADD / EDIT MODAL ================= */}
            {(allowAdd || allowEdit) && (
                <CustomModal
                    isOpen={Boolean(formMode)}
                    onClose={handleCloseFormModal}
                    title={
                        formMode === "edit"
                            ? `Update ${entityName} — ${getItemLabel(editingItem)}`
                            : `Add New ${entityName}`
                    }
                    headerSizeClassName={formColsClass === "cols_3" ? "large" : "medium"}
                    bodyContent={
                        <form
                            id="reusableCrudForm"
                            className="crud_modal_form"
                            onSubmit={handleSubmit(onFormSubmit)}
                            noValidate
                        >
                            <p className="crud_req_note">
                                Fields marked with <span className="req_star">*</span> are
                                required.
                                {formMode === "edit" &&
                                    " Only modified fields will be sent on update."}
                            </p>

                            <div className={`crud_fields_grid ${formColsClass}`}>
                                {formFields.map((field) => renderFormField(field))}
                            </div>
                        </form>
                    }
                    footerButtons={
                        <>
                            <CustomButton
                                btnTitle="Cancel"
                                btnStyle="btn_white_outline"
                                btnSize="size_sm"
                                btnClick={handleCloseFormModal}
                            />
                            <CustomButton
                                btnTitle={
                                    formMode === "edit"
                                        ? `Update ${entityName}`
                                        : `Create ${entityName}`
                                }
                                btnStyle="btn_navy_filled"
                                btnSize="size_sm"
                                isLoading={isSubmitting}
                                btnClick={() =>
                                    document.getElementById("reusableCrudForm")?.requestSubmit()
                                }
                            />
                        </>
                    }
                />
            )}

            {/* ================= VIEW DETAILS MODAL ================= */}
            {allowView && (
                <CustomModal
                    isOpen={Boolean(viewingItem)}
                    onClose={() => setViewingItem(null)}
                    title={
                        viewingItem
                            ? `${entityName} Details — ${getItemLabel(viewingItem)}`
                            : `${entityName} Details`
                    }
                    headerSizeClassName={viewColsClass === "cols_3" ? "large" : "medium"}
                    bodyContent={
                        viewingItem && (
                            <div className={`crud_view_details_grid ${viewColsClass}`}>
                                {resolvedViewFields.map((vf) => (
                                    <div
                                        key={vf.key}
                                        className={`view_detail_cell ${getSpanClass(
                                            vf.colSpan,
                                            vf.fullWidth
                                        )}`}
                                    >
                                        <span className="view_lbl">{vf.label}</span>
                                        <div className="view_val">
                                            {vf.render
                                                ? vf.render(viewingItem[vf.key], viewingItem)
                                                : viewingItem[vf.key] !== "" &&
                                                    viewingItem[vf.key] !== null &&
                                                    viewingItem[vf.key] !== undefined
                                                    ? String(viewingItem[vf.key])
                                                    : "—"}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )
                    }
                    footerButtons={
                        <>
                            {allowEdit && (
                                <CustomButton
                                    btnTitle="Update"
                                    btnStyle="btn_navy_outline"
                                    btnSize="size_sm"
                                    icon={<FaEdit />}
                                    btnClick={() => {
                                        const target = viewingItem;
                                        setViewingItem(null);
                                        handleOpenEdit(target);
                                    }}
                                />
                            )}
                            <CustomButton
                                btnTitle="Close"
                                btnStyle="btn_navy_filled"
                                btnSize="size_sm"
                                btnClick={() => setViewingItem(null)}
                            />
                        </>
                    }
                />
            )}

            

            {/* ================= DELETE CONFIRMATION MODAL ================= */}
            {allowDelete && (
                <CustomModal
                    isOpen={Boolean(deletingItem)}
                    onClose={() => setDeletingItem(null)}
                    title={`Delete ${entityName}?`}
                    headerSizeClassName="small"
                    bodyContent={
                        <p className="crud_delete_copy">
                            Are you sure you want to permanently delete{" "}
                            <strong>{getItemLabel(deletingItem)}</strong>? This action cannot be
                            undone.
                        </p>
                    }
                    footerButtons={
                        <>
                            <CustomButton
                                btnTitle="Cancel"
                                btnStyle="btn_white_outline"
                                btnSize="size_sm"
                                btnClick={() => setDeletingItem(null)}
                            />
                            <CustomButton
                                btnTitle={`Yes, Delete ${entityName}`}
                                btnStyle="btn_danger_filled"
                                btnSize="size_sm"
                                isLoading={isSubmitting}
                                btnClick={handleConfirmDelete}
                            />
                        </>
                    }
                />
            )}

            
        </div>

    );
};