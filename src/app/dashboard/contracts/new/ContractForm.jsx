// app/dashboard/contracts/new/ContractForm.jsx
"use client";

import CustomSelect from "@/app/components/CustomSelect";
import MoneyInput from "@/app/components/MoneyInput";
import PersianDatePicker from "@/app/components/PersianDatePicker";
import PersianNumber from "@/app/components/PersianNumber";
import SpinnerMini from "@/app/components/SpinnerMini";
import { toast } from "@/app/components/toast";
import Image from "next/image";
import {
    startTransition,
    useActionState,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { FaCheck, FaChevronDown, FaPlus } from "react-icons/fa";
import { IoStarSharp } from "react-icons/io5";
import { createContractAction } from "./actions";

/* ──────────────────────────────────────────────────────────
   Design tokens (Tailwind classes)
   ────────────────────────────────────────────────────────── */
const labelClass =
    "flex items-center gap-1 text-[13px] font-medium text-night-700/80 dark:text-cream-50/80";

const baseInput =
    "w-full h-11 rounded-sm border bg-white dark:bg-night-800/60 px-3.5 text-base sm:text-sm " +
    "text-night-900 dark:text-cream-50 outline-none transition-all duration-200 " +
    "placeholder:text-night-700/40 dark:placeholder:text-cream-50/40 " +
    "focus:ring-4";

const inputOk =
    "border-night-700/15 dark:border-cream-50/15 hover:border-night-700/30 dark:hover:border-cream-50/30 " +
    "focus:border-blue-500 focus:ring-blue-500/15";

const inputBad = "border-red-500/70 focus:border-red-500 focus:ring-red-500/15";

const inputCls = (error, extra = "") =>
    `${baseInput} ${error ? inputBad : inputOk} ${extra}`;

/* ──────────────────────────────────────────────────────────
   Options
   ────────────────────────────────────────────────────────── */
const serviceLevelOptions = [
    { value: "standard", label: "استاندارد" },
    { value: "advanced", label: "پیشرفته" },
    { value: "gold", label: "طلایی" },
    { value: "other", label: "سایر" },
];

const usageTypeOptions = [
    { value: "residential", label: "مسکونی" },
    { value: "commercial", label: "تجاری-اداری" },
    { value: "medical", label: "مراکز درمانی" },
    { value: "hotel", label: "هتل و مسافرخانه" },
];

const doorTypeOptions = [
    { value: "automatic", label: "اتوماتیک" },
    { value: "semi_automatic", label: "نیمه‌اتوماتیک" },
];

const emptyEquipment = () => ({
    device_type: "",
    quantity: 1,
    usage_type: "residential",
    capacity_persons: "",
    capacity_kg: "",
    stops_count: "",
    door_type: "automatic",
});

/* ──────────────────────────────────────────────────────────
   Helpers
   ────────────────────────────────────────────────────────── */
function diffMonths(start, end) {
    if (!start || !end) return "";
    const s = new Date(start);
    const e = new Date(end);
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return "";
    let months =
        (e.getFullYear() - s.getFullYear()) * 12 +
        (e.getMonth() - s.getMonth());
    if (e.getDate() >= s.getDate()) months += 1;
    return months > 0 ? months : "";
}

// محاسبه‌ی ظرفیت (کیلوگرم) از ظرفیت (نفر) — هر نفر ۷۵ کیلوگرم
function autoKgFromPersons(persons) {
    const n = Number(persons || 0);
    return n > 0 ? String(n * 75) : "";
}

const REQUIRED_MSG = "این فیلد الزامی است";
const DISCOUNT_MSG = "تخفیف نمی‌تواند بیشتر از مبلغ کل باشد";

/* ──────────────────────────────────────────────────────────
   Small building blocks
   ────────────────────────────────────────────────────────── */
function RequiredStar() {
    return (
        <IoStarSharp
            aria-label="الزامی"
            className="h-2 w-2 text-amber-600 dark:text-amber-500"
        />
    );
}

function FieldError({ id, error }) {
    if (!error) return null;
    return (
        <p
            id={id}
            role="alert"
            className="mt-0.5 flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400"
        >
            <span
                aria-hidden="true"
                className="inline-block h-1 w-1 rounded-full bg-current"
            />
            {error}
        </p>
    );
}

/** Wrapper: label + control + error (keeps data-error-key for scroll-to-error) */
function Field({
    errorKey,
    htmlFor,
    label,
    required,
    hint,
    error,
    className = "",
    children,
    asSpan = false,
}) {
    const LabelTag = asSpan ? "span" : "label";
    return (
        <div
            data-error-key={errorKey}
            className={`flex min-h-11 min-w-0 flex-col gap-1.5 ${className}`}
        >
            <LabelTag
                {...(!asSpan ? { htmlFor } : {})}
                className={labelClass}
            >
                {label}
                {required && <RequiredStar />}
                {hint && (
                    <span className="mr-1 text-[11px] font-normal text-amber-700 dark:text-amber-300">
                        {hint}
                    </span>
                )}
            </LabelTag>
            {children}
            <FieldError
                id={htmlFor ? `${htmlFor}-error` : undefined}
                error={error}
            />
        </div>
    );
}

/** Card-style section with numbered header */
function Section({ step, title, description, children, className = "" }) {
    return (
        <section
            className={`rounded-lg border border-night-700/10 bg-white p-4 shadow-md shadow-black/20 dark:shadow-white/20 dark:border-cream-50/10 dark:bg-night-900 sm:p-6 ${className}`}
        >
            <header className="mb-5 flex items-start gap-3">
                <span
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600/10 text-sm font-bold text-blue-600 dark:bg-blue-500/15 dark:text-blue-400"
                >
                    {step.toLocaleString("fa-IR")}
                </span>
                <div className="min-w-0">
                    <h2 className="text-base font-bold leading-8 text-night-900 dark:text-cream-50">
                        {title}
                    </h2>
                    {description && (
                        <p className="text-xs text-night-700/60 dark:text-cream-50/60">
                            {description}
                        </p>
                    )}
                </div>
            </header>
            {children}
        </section>
    );
}

function UserAvatar({ user, size = "md" }) {
    const sizeCls = size === "sm" ? "h-9 w-9 text-sm" : "h-11 w-11 text-base";
    const initial = user?.first_name?.charAt(0) || "?";
    return (
        <span
            className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-sky-700/30 bg-sky-100 font-bold text-sky-700 dark:bg-sky-500/20 dark:text-sky-300 ${sizeCls}`}
        >
            {user?.avatar_url ? (
                <Image
                    src={user.avatar_url}
                    alt=""
                    fill
                    sizes="44px"
                    className="object-cover"
                />
            ) : (
                <span aria-hidden="true">{initial}</span>
            )}
        </span>
    );
}

/* ──────────────────────────────────────────────────────────
   User search select
   ────────────────────────────────────────────────────────── */
function UserSearchSelect({ users, value, onChange, error, describedBy }) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const ref = useRef(null);

    const selected = users.find((u) => u.id === value);

    useEffect(() => {
        function onDown(e) {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        }
        document.addEventListener("mousedown", onDown);
        return () => document.removeEventListener("mousedown", onDown);
    }, []);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return users;
        return users.filter((u) => {
            const full = `${u.first_name ?? ""} ${
                u.last_name ?? ""
            }`.toLowerCase();
            return (
                full.includes(q) ||
                (u.phone ?? "").includes(q) ||
                (u.national_id ?? "").includes(q)
            );
        });
    }, [users, query]);

    function pick(u) {
        onChange(u.id);
        setQuery("");
        setOpen(false);
    }

    return (
        <div
            ref={ref}
            className="relative"
            onKeyDown={(e) => {
                if (e.key === "Escape") setOpen(false);
            }}
        >
            <button
                type="button"
                onClick={() => setOpen((p) => !p)}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-invalid={!!error}
                aria-describedby={describedBy}
                className={`flex min-h-[56px] w-full items-center justify-between gap-3 rounded-sm border bg-white px-3 py-2 text-right text-sm outline-none transition-all duration-200 focus:ring-4 dark:bg-night-800/60 ${
                    error
                        ? inputBad
                        : `${inputOk} ${
                              open
                                  ? "border-blue-500 ring-4 ring-blue-500/15"
                                  : ""
                          }`
                }`}
            >
                {selected ? (
                    <span className="flex min-w-0 items-center gap-3">
                        <UserAvatar
                            user={selected}
                            size="sm"
                        />
                        <span className="flex min-w-0 flex-col text-right">
                            <span className="truncate text-sm font-semibold text-night-900 dark:text-cream-50">
                                {`${selected.first_name ?? ""} ${
                                    selected.last_name ?? ""
                                }`.trim() || "کاربر"}
                            </span>
                            <span className="truncate text-[11px] text-night-700/60 dark:text-cream-50/60">
                                {selected.national_id ? (
                                    <>
                                        کد ملی:{" "}
                                        <PersianNumber
                                            value={selected.national_id}
                                        />
                                    </>
                                ) : selected.phone ? (
                                    <PersianNumber value={selected.phone} />
                                ) : (
                                    "—"
                                )}
                            </span>
                        </span>
                    </span>
                ) : (
                    <span className="text-night-700/40 dark:text-cream-50/40">
                        انتخاب مشتری...
                    </span>
                )}
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-night-700/5 dark:bg-cream-50/10">
                    <FaChevronDown
                        className={`h-3 w-3 transition-transform duration-300 ${
                            open
                                ? "rotate-180 text-blue-500"
                                : "text-night-700/50 dark:text-cream-50/50"
                        }`}
                    />
                </span>
            </button>

            {open && (
                <div className="absolute z-50 mt-2 w-full overflow-hidden rounded-sm border border-night-700/10 bg-white shadow-2xl dark:border-cream-50/10 dark:bg-night-800">
                    <div className="border-b border-night-700/10 p-2 dark:border-cream-50/10">
                        <input
                            autoFocus
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="جستجو بر اساس نام، کد ملی یا تلفن..."
                            className="h-11 w-full rounded-lg border border-night-700/10 bg-transparent px-3 text-base outline-none placeholder:text-night-700/40 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 dark:border-cream-50/10 dark:placeholder:text-cream-50/40 sm:text-sm"
                        />
                    </div>
                    <ul
                        role="listbox"
                        className="max-h-72 overflow-y-auto overscroll-contain py-1"
                    >
                        {filtered.length === 0 && (
                            <li className="px-3 py-8 text-center text-sm text-night-700/50 dark:text-cream-50/50">
                                کاربری یافت نشد.
                            </li>
                        )}
                        {filtered.map((u) => {
                            const isSelected = u.id === value;
                            const fullName =
                                `${u.first_name ?? ""} ${
                                    u.last_name ?? ""
                                }`.trim() || "کاربر";
                            return (
                                <li
                                    key={u.id}
                                    role="option"
                                    aria-selected={isSelected}
                                >
                                    <button
                                        type="button"
                                        onClick={() => pick(u)}
                                        className={`flex min-h-[48px] w-full items-center gap-3 px-3 py-2 text-right transition-colors duration-150 ${
                                            isSelected
                                                ? "bg-blue-50 dark:bg-blue-900/30"
                                                : "hover:bg-cream-100 dark:hover:bg-night-700"
                                        }`}
                                    >
                                        <UserAvatar
                                            user={u}
                                            size="sm"
                                        />
                                        <span
                                            className={`min-w-0 flex-1 truncate text-sm ${
                                                isSelected
                                                    ? "font-semibold text-blue-700 dark:text-blue-300"
                                                    : "text-night-900 dark:text-cream-50"
                                            }`}
                                        >
                                            {fullName}
                                        </span>
                                        {isSelected && (
                                            <FaCheck className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                                        )}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}
        </div>
    );
}

/* ──────────────────────────────────────────────────────────
   Form
   ────────────────────────────────────────────────────────── */
function ContractFormInner({ users, formAction, state, pending }) {
    const [selectedUserId, setSelectedUserId] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [durationMonths, setDurationMonths] = useState("");
    const [serviceLevel, setServiceLevel] = useState("standard");
    const [otherServiceLevel, setOtherServiceLevel] = useState("");
    const [address, setAddress] = useState("");
    const [unitPrice, setUnitPrice] = useState("");
    const [discountAmount, setDiscountAmount] = useState("");

    const [equipment, setEquipment] = useState([emptyEquipment()]);

    const [errors, setErrors] = useState({});

    const computedTotal = Math.max(
        0,
        (Number(unitPrice || 0) - Number(discountAmount || 0)) *
            Number(durationMonths || 0),
    );

    const discountTooHigh =
        Number(discountAmount || 0) > Number(unitPrice || 0) &&
        Number(discountAmount || 0) > 0;

    const [durationAuto, setDurationAuto] = useState(true);

    useEffect(() => {
        if (!durationAuto) return;
        const auto = diffMonths(startDate, endDate);
        if (auto !== "") setDurationMonths(String(auto));
    }, [startDate, endDate, durationAuto]);

    function handleDurationChange(v) {
        setDurationMonths(v);
        setDurationAuto(false); // کاربر دستی وارد کرد → دیگه auto نکن
        clearError("duration_months");
    }

    const [kgAuto, setKgAuto] = useState({}); // { [index]: boolean }

    function updateEquipment(index, field, value) {
        const autoKg = field === "capacity_persons" && kgAuto[index] !== false;

        setEquipment((prev) =>
            prev.map((item, i) => {
                if (i !== index) return item;
                const updated = { ...item, [field]: value };
                // اگه کاربر قبلاً kg رو دستی وارد نکرده، از نفر محاسبه کن
                if (autoKg) updated.capacity_kg = autoKgFromPersons(value);
                return updated;
            }),
        );

        if (autoKg) setKgAuto((p) => ({ ...p, [index]: true }));
        // اگه capacity_kg دستی وارد شد → auto رو خاموش کن
        if (field === "capacity_kg")
            setKgAuto((p) => ({ ...p, [index]: false }));

        clearError(`equipment_${index}_${field}`);
        if (autoKg) clearError(`equipment_${index}_capacity_kg`);
    }

    function clearError(key) {
        setErrors((prev) => {
            if (!prev[key]) return prev;
            const next = { ...prev };
            delete next[key];
            return next;
        });
    }

    function addEquipment() {
        setEquipment((prev) => [...prev, emptyEquipment()]);
    }

    function resetForm() {
        setSelectedUserId("");
        setStartDate("");
        setEndDate("");
        setDurationMonths("");
        setDurationAuto(true);
        setServiceLevel("standard");
        setOtherServiceLevel("");
        setAddress("");
        setUnitPrice("");
        setDiscountAmount("");
        setEquipment([emptyEquipment()]);
        setKgAuto({});
        setErrors({});
    }

    function validate() {
        const errs = {};

        if (!selectedUserId) errs.user_id = REQUIRED_MSG;
        if (!startDate) errs.start_date = REQUIRED_MSG;
        if (!endDate) errs.end_date = REQUIRED_MSG;
        if (!durationMonths || Number(durationMonths) <= 0)
            errs.duration_months = REQUIRED_MSG;
        if (!serviceLevel) errs.service_level = REQUIRED_MSG;
        if (serviceLevel === "other" && !otherServiceLevel)
            errs.other_service_level = REQUIRED_MSG;
        if (!address || address.trim() === "") errs.address = REQUIRED_MSG;
        if (!unitPrice || Number(unitPrice) <= 0)
            errs.unit_price = REQUIRED_MSG;

        if (discountTooHigh) errs.discount_amount = DISCOUNT_MSG;

        equipment.forEach((eq, i) => {
            if (!eq.device_type || eq.device_type.trim() === "")
                errs[`equipment_${i}_device_type`] = REQUIRED_MSG;
            if (!eq.quantity || Number(eq.quantity) <= 0)
                errs[`equipment_${i}_quantity`] = REQUIRED_MSG;
            if (!eq.usage_type)
                errs[`equipment_${i}_usage_type`] = REQUIRED_MSG;
            if (!eq.capacity_persons || Number(eq.capacity_persons) <= 0)
                errs[`equipment_${i}_capacity_persons`] = REQUIRED_MSG;
            if (!eq.capacity_kg || Number(eq.capacity_kg) <= 0)
                errs[`equipment_${i}_capacity_kg`] = REQUIRED_MSG;
            if (!eq.stops_count || Number(eq.stops_count) <= 0)
                errs[`equipment_${i}_stops_count`] = REQUIRED_MSG;
            if (!eq.door_type) errs[`equipment_${i}_door_type`] = REQUIRED_MSG;
        });

        return errs;
    }

    function handleSubmit(e) {
        e.preventDefault();
        if (pending) return;
        const errs = validate();
        setErrors(errs);

        const errorCount = Object.keys(errs).length;
        if (errorCount > 0) {
            toast.error(
                `${errorCount.toLocaleString(
                    "fa-IR",
                )} فیلد الزامی تکمیل نشده است.`,
            );
            const firstKey = Object.keys(errs)[0];
            const el = document.querySelector(`[data-error-key="${firstKey}"]`);
            if (el) {
                el.scrollIntoView({ behavior: "smooth", block: "center" });
            }
            return;
        }

        const formData = new FormData(e.currentTarget);
        // فراخوانی اکشن باید داخل transition باشد (React 19)
        startTransition(() => formAction(formData));
    }

    useEffect(() => {
        if (state.message && state.ts) {
            if (state.ok) {
                toast.success(state.message);
                resetForm();
            } else {
                toast.error(state.message);
            }
        }
        if (state.errors) {
            setErrors((prev) => ({ ...prev, ...state.errors }));
        }
    }, [state.ts, state.ok, state.message, state.errors]);

    const discountError = discountTooHigh
        ? DISCOUNT_MSG
        : errors.discount_amount;

    return (
        <form
            onSubmit={handleSubmit}
            noValidate
            className="mx-auto my-4 flex max-w-3xl flex-col gap-4 px-3 text-night-700 dark:text-cream-50 sm:my-8 sm:gap-6 sm:px-0"
        >
            <div
                inert={pending}
                aria-busy={pending}
                className={`flex flex-col gap-6 transition-all duration-300 sm:gap-6 ${
                    pending
                        ? "pointer-events-none select-none opacity-50 grayscale"
                        : "opacity-100"
                }`}
            >
                {/* ۱. مشتری */}
                <Section
                    step={1}
                    title="مشتری"
                    description="طرف قرارداد را انتخاب کنید"
                >
                    <Field
                        errorKey="user_id"
                        asSpan
                        label="مشتری"
                        required
                        error={errors.user_id}
                    >
                        <UserSearchSelect
                            users={users}
                            value={selectedUserId}
                            onChange={(v) => {
                                setSelectedUserId(v);
                                clearError("user_id");
                            }}
                            error={errors.user_id}
                        />
                        <input
                            type="hidden"
                            name="user_id"
                            value={selectedUserId}
                        />
                    </Field>
                </Section>

                {/* ۲. مدت قرارداد */}
                <Section
                    step={2}
                    title="مدت قرارداد"
                    description="با انتخاب تاریخ‌ها، مدت به‌صورت خودکار محاسبه می‌شود"
                >
                    <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-3">
                        <Field
                            errorKey="start_date"
                            asSpan
                            label="تاریخ شروع"
                            required
                            error={errors.start_date}
                        >
                            <PersianDatePicker
                                name="start_date"
                                value={startDate}
                                onChange={(v) => {
                                    setStartDate(v);
                                    clearError("start_date");
                                }}
                            />
                        </Field>

                        <Field
                            errorKey="end_date"
                            asSpan
                            label="تاریخ پایان"
                            required
                            error={errors.end_date}
                        >
                            <PersianDatePicker
                                name="end_date"
                                value={endDate}
                                onChange={(v) => {
                                    setEndDate(v);
                                    clearError("end_date");
                                }}
                            />
                        </Field>

                        <Field
                            errorKey="duration_months"
                            htmlFor="duration_months"
                            label="مدت (ماه)"
                            required
                            error={errors.duration_months}
                        >
                            <input
                                id="duration_months"
                                name="duration_months"
                                type="number"
                                inputMode="numeric"
                                min={1}
                                value={durationMonths}
                                onChange={(e) =>
                                    handleDurationChange(e.target.value)
                                }
                                aria-invalid={!!errors.duration_months}
                                aria-describedby={
                                    errors.duration_months
                                        ? "duration_months-error"
                                        : undefined
                                }
                                className={inputCls(errors.duration_months)}
                            />
                        </Field>
                    </div>
                </Section>

                {/* ۳. سطح خدمات */}
                <Section
                    step={3}
                    title="سطح خدمات"
                    description="بسته‌ی خدماتی قرارداد را مشخص کنید"
                >
                    <div className="flex flex-col gap-4">
                        <div
                            data-error-key="service_level"
                            className="flex flex-col gap-1.5"
                        >
                            <div
                                role="radiogroup"
                                aria-label="سطح خدمات"
                                className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                            >
                                {serviceLevelOptions.map((opt) => {
                                    const isSelected =
                                        serviceLevel === opt.value;
                                    return (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            role="radio"
                                            aria-checked={isSelected}
                                            onClick={() => {
                                                setServiceLevel(opt.value);
                                                clearError("service_level");
                                            }}
                                            className={`relative flex h-10 cursor-pointer items-center justify-center gap-2 rounded-sm border text-sm font-medium outline-none transition-all duration-200 focus-visible:ring-4 focus-visible:ring-amber-500/20 ${
                                                isSelected
                                                    ? "border-amber-500 bg-amber-50 text-amber-700 shadow-sm dark:bg-amber-500/10 dark:text-amber-300"
                                                    : "border-night-700/15 bg-white hover:border-amber-500/50 hover:bg-amber-50/40 dark:border-cream-50/15 dark:bg-night-800/60 dark:hover:bg-amber-500/5"
                                            }`}
                                        >
                                            {isSelected && (
                                                <FaCheck className="h-3 w-3" />
                                            )}
                                            {opt.label}
                                        </button>
                                    );
                                })}
                            </div>
                            <input
                                type="hidden"
                                name="service_level"
                                value={serviceLevel}
                            />
                            <FieldError error={errors.service_level} />
                        </div>

                        {serviceLevel === "other" && (
                            <Field
                                errorKey="other_service_level"
                                htmlFor="other_service_level"
                                label="توضیح سطح خدمات"
                                required
                                error={errors.other_service_level}
                            >
                                <input
                                    id="other_service_level"
                                    name="other_service_level"
                                    type="text"
                                    value={otherServiceLevel}
                                    onChange={(e) => {
                                        setOtherServiceLevel(e.target.value);
                                        clearError("other_service_level");
                                    }}
                                    placeholder="سطح خدمات را شرح دهید"
                                    aria-invalid={!!errors.other_service_level}
                                    aria-describedby={
                                        errors.other_service_level
                                            ? "other_service_level-error"
                                            : undefined
                                    }
                                    className={inputCls(
                                        errors.other_service_level,
                                    )}
                                />
                            </Field>
                        )}
                    </div>
                </Section>

                {/* ۴. آدرس */}
                <Section
                    step={4}
                    title="آدرس"
                    description="محل استقرار تجهیزات"
                >
                    <Field
                        errorKey="address"
                        htmlFor="address"
                        label="آدرس قرارداد"
                        required
                        error={errors.address}
                    >
                        <textarea
                            id="address"
                            name="address"
                            rows={3}
                            value={address}
                            onChange={(e) => {
                                setAddress(e.target.value);
                                clearError("address");
                            }}
                            placeholder="آدرس دقیق را وارد کنید"
                            aria-invalid={!!errors.address}
                            aria-describedby={
                                errors.address ? "address-error" : undefined
                            }
                            className={`${inputCls(
                                errors.address,
                            )} h-auto resize-none py-3 leading-7`}
                        />
                    </Field>
                </Section>

                {/* ۵. تجهیزات */}
                <Section
                    step={5}
                    title="تجهیزات"
                    description="یک یا چند دستگاه به قرارداد اضافه کنید"
                >
                    <div className="flex flex-col gap-4">
                        {equipment.map((eq, i) => (
                            <fieldset
                                key={i}
                                className="min-w-0 rounded-sm border border-night-700/10 bg-cream-50/60 p-3 dark:border-cream-50/10 dark:bg-night-800/40 sm:p-4"
                            >
                                <legend className="mb-3 flex items-center gap-2 px-1 text-sm font-semibold text-night-900 dark:text-cream-50">
                                    <span className="rounded-md bg-blue-600/10 px-2 py-0.5 text-xs text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                                        دستگاه {(i + 1).toLocaleString("fa-IR")}
                                    </span>
                                </legend>

                                <div className="grid grid-cols-2 items-start gap-3 sm:grid-cols-6">
                                    <Field
                                        errorKey={`equipment_${i}_device_type`}
                                        htmlFor={`device_type_${i}`}
                                        label="نوع دستگاه"
                                        required
                                        error={
                                            errors[`equipment_${i}_device_type`]
                                        }
                                        className="col-span-2 sm:col-span-4"
                                    >
                                        <input
                                            id={`device_type_${i}`}
                                            name={`device_type_${i}`}
                                            value={eq.device_type}
                                            onChange={(e) =>
                                                updateEquipment(
                                                    i,
                                                    "device_type",
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="نوع دستگاه را وارد کنید"
                                            aria-invalid={
                                                !!errors[
                                                    `equipment_${i}_device_type`
                                                ]
                                            }
                                            aria-describedby={
                                                errors[
                                                    `equipment_${i}_device_type`
                                                ]
                                                    ? `device_type_${i}-error`
                                                    : undefined
                                            }
                                            className={inputCls(
                                                errors[
                                                    `equipment_${i}_device_type`
                                                ],
                                            )}
                                        />
                                    </Field>

                                    <Field
                                        errorKey={`equipment_${i}_quantity`}
                                        htmlFor={`quantity_${i}`}
                                        label="تعداد"
                                        required
                                        error={
                                            errors[`equipment_${i}_quantity`]
                                        }
                                        className="sm:col-span-2"
                                    >
                                        <input
                                            id={`quantity_${i}`}
                                            name={`quantity_${i}`}
                                            type="number"
                                            inputMode="numeric"
                                            min={1}
                                            value={eq.quantity}
                                            onChange={(e) =>
                                                updateEquipment(
                                                    i,
                                                    "quantity",
                                                    e.target.value,
                                                )
                                            }
                                            aria-invalid={
                                                !!errors[
                                                    `equipment_${i}_quantity`
                                                ]
                                            }
                                            aria-describedby={
                                                errors[
                                                    `equipment_${i}_quantity`
                                                ]
                                                    ? `quantity_${i}-error`
                                                    : undefined
                                            }
                                            className={inputCls(
                                                errors[
                                                    `equipment_${i}_quantity`
                                                ],
                                            )}
                                        />
                                    </Field>

                                    <Field
                                        errorKey={`equipment_${i}_stops_count`}
                                        htmlFor={`stops_count_${i}`}
                                        label="تعداد توقف"
                                        required
                                        error={
                                            errors[`equipment_${i}_stops_count`]
                                        }
                                        className="sm:col-span-2"
                                    >
                                        <input
                                            id={`stops_count_${i}`}
                                            name={`stops_count_${i}`}
                                            type="number"
                                            inputMode="numeric"
                                            min={1}
                                            value={eq.stops_count}
                                            onChange={(e) =>
                                                updateEquipment(
                                                    i,
                                                    "stops_count",
                                                    e.target.value,
                                                )
                                            }
                                            aria-invalid={
                                                !!errors[
                                                    `equipment_${i}_stops_count`
                                                ]
                                            }
                                            aria-describedby={
                                                errors[
                                                    `equipment_${i}_stops_count`
                                                ]
                                                    ? `stops_count_${i}-error`
                                                    : undefined
                                            }
                                            className={inputCls(
                                                errors[
                                                    `equipment_${i}_stops_count`
                                                ],
                                            )}
                                        />
                                    </Field>

                                    <Field
                                        errorKey={`equipment_${i}_usage_type`}
                                        asSpan
                                        label="کاربری"
                                        required
                                        error={
                                            errors[`equipment_${i}_usage_type`]
                                        }
                                        className="sm:col-span-2"
                                    >
                                        <CustomSelect
                                            name={`usage_type_${i}`}
                                            value={
                                                eq.usage_type || "residential"
                                            }
                                            onChange={(v) =>
                                                updateEquipment(
                                                    i,
                                                    "usage_type",
                                                    v,
                                                )
                                            }
                                            options={usageTypeOptions}
                                            error={
                                                errors[
                                                    `equipment_${i}_usage_type`
                                                ]
                                            }
                                        />
                                    </Field>

                                    <Field
                                        errorKey={`equipment_${i}_door_type`}
                                        asSpan
                                        label="نوع درب"
                                        required
                                        error={
                                            errors[`equipment_${i}_door_type`]
                                        }
                                        className="sm:col-span-2"
                                    >
                                        <CustomSelect
                                            name={`door_type_${i}`}
                                            value={eq.door_type || "automatic"}
                                            onChange={(v) =>
                                                updateEquipment(
                                                    i,
                                                    "door_type",
                                                    v,
                                                )
                                            }
                                            options={doorTypeOptions}
                                            error={
                                                errors[
                                                    `equipment_${i}_door_type`
                                                ]
                                            }
                                        />
                                    </Field>

                                    <Field
                                        errorKey={`equipment_${i}_capacity_persons`}
                                        htmlFor={`capacity_persons_${i}`}
                                        label="ظرفیت (نفر)"
                                        required
                                        error={
                                            errors[
                                                `equipment_${i}_capacity_persons`
                                            ]
                                        }
                                        className="sm:col-span-3"
                                    >
                                        <input
                                            id={`capacity_persons_${i}`}
                                            name={`capacity_persons_${i}`}
                                            type="number"
                                            inputMode="numeric"
                                            min={1}
                                            value={eq.capacity_persons}
                                            onChange={(e) =>
                                                updateEquipment(
                                                    i,
                                                    "capacity_persons",
                                                    e.target.value,
                                                )
                                            }
                                            aria-invalid={
                                                !!errors[
                                                    `equipment_${i}_capacity_persons`
                                                ]
                                            }
                                            aria-describedby={
                                                errors[
                                                    `equipment_${i}_capacity_persons`
                                                ]
                                                    ? `capacity_persons_${i}-error`
                                                    : undefined
                                            }
                                            className={inputCls(
                                                errors[
                                                    `equipment_${i}_capacity_persons`
                                                ],
                                            )}
                                        />
                                    </Field>

                                    <Field
                                        errorKey={`equipment_${i}_capacity_kg`}
                                        htmlFor={`capacity_kg_${i}`}
                                        label="ظرفیت (کیلوگرم)"
                                        required
                                        error={
                                            errors[`equipment_${i}_capacity_kg`]
                                        }
                                        className="sm:col-span-3"
                                    >
                                        <input
                                            id={`capacity_kg_${i}`}
                                            name={`capacity_kg_${i}`}
                                            type="number"
                                            inputMode="numeric"
                                            min={1}
                                            value={eq.capacity_kg}
                                            onChange={(e) =>
                                                updateEquipment(
                                                    i,
                                                    "capacity_kg",
                                                    e.target.value,
                                                )
                                            }
                                            aria-invalid={
                                                !!errors[
                                                    `equipment_${i}_capacity_kg`
                                                ]
                                            }
                                            aria-describedby={
                                                errors[
                                                    `equipment_${i}_capacity_kg`
                                                ]
                                                    ? `capacity_kg_${i}-error`
                                                    : undefined
                                            }
                                            className={inputCls(
                                                errors[
                                                    `equipment_${i}_capacity_kg`
                                                ],
                                            )}
                                        />
                                    </Field>
                                </div>
                            </fieldset>
                        ))}

                        <button
                            type="button"
                            onClick={addEquipment}
                            className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-dashed border-blue-500/50 text-sm font-medium text-blue-600 outline-none transition-all duration-200 hover:bg-blue-50/60 focus-visible:ring-4 focus-visible:ring-blue-500/20 dark:text-blue-400 dark:hover:bg-blue-500/10"
                        >
                            <FaPlus className="h-3 w-3" />
                            افزودن تجهیز
                        </button>
                        <input
                            type="hidden"
                            name="equipment_count"
                            value={equipment.length}
                        />
                    </div>
                </Section>

                {/* ۶. مبالغ */}
                <Section
                    step={6}
                    title="مبالغ"
                    // description="مبلغ کل = (قیمت واحد − تخفیف) × مدت (ماه)"
                >
                    <div className="flex flex-col gap-4">
                        <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
                            <Field
                                errorKey="unit_price"
                                htmlFor="unit_price"
                                label="قیمت واحد"
                                required
                                hint="(ریال)"
                                error={errors.unit_price}
                            >
                                <MoneyInput
                                    id="unit_price"
                                    name="unit_price"
                                    value={unitPrice}
                                    onChange={(v) => {
                                        setUnitPrice(v);
                                        clearError("unit_price");
                                        if (discountTooHigh) {
                                            clearError("discount_amount");
                                        }
                                    }}
                                    className={inputCls(errors.unit_price)}
                                />
                            </Field>

                            <Field
                                errorKey="discount_amount"
                                htmlFor="discount_amount"
                                label="تخفیف"
                                hint="(ریال)"
                                error={discountError}
                            >
                                <MoneyInput
                                    id="discount_amount"
                                    name="discount_amount"
                                    value={discountAmount}
                                    onChange={(v) => {
                                        setDiscountAmount(v);
                                        clearError("discount_amount");
                                    }}
                                    className={inputCls(
                                        discountTooHigh ||
                                            errors.discount_amount,
                                    )}
                                />
                            </Field>
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <span className={labelClass}>
                                مبلغ کل قرارداد
                                <span className="mr-1 text-[11px] font-normal text-amber-700 dark:text-amber-300">
                                    (ریال)
                                </span>
                            </span>
                            <output
                                aria-live="polite"
                                className="flex items-center justify-between rounded-sm border border-amber-600/30 bg-amber-500/10 px-4 py-3.5 dark:border-amber-500/30 dark:bg-amber-500/5"
                            >
                                <span className="text-lg font-bold text-amber-800 dark:text-amber-300">
                                    {computedTotal.toLocaleString("fa-IR")} ریال
                                </span>
                            </output>
                            <input
                                type="hidden"
                                name="total_amount"
                                value={computedTotal}
                            />
                        </div>
                    </div>
                </Section>
            </div>

            {/* نوار عملیات چسبان */}
            <div className="sticky bottom-0 z-40 -mx-3 border-t border-night-700/10 bg-white/85 px-3 py-3 backdrop-blur-md dark:border-cream-50/10 dark:bg-night-900/85 sm:mx-0 sm:rounded-lg sm:border sm:px-5 sm:shadow-lg">
                <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 flex-col">
                        <span className="text-[11px] text-night-700/60 dark:text-cream-50/60">
                            مبلغ کل
                        </span>
                        <span className="truncate text-sm font-bold text-amber-800 dark:text-amber-300 sm:text-base">
                            {computedTotal.toLocaleString("fa-IR")} ریال
                        </span>
                    </div>
                    <SubmitButton pending={pending} />
                </div>
            </div>
        </form>
    );
}

function SubmitButton({ pending }) {
    return (
        <button
            type="submit"
            disabled={pending}
            className={`flex h-12 min-w-[140px] items-center justify-center gap-2 rounded-sm bg-blue-600 px-6 text-lg text-white shadow-md shadow-blue-600/20 outline-none transition-all duration-200 focus-visible:ring-4 focus-visible:ring-blue-500/30 ${
                pending
                    ? "cursor-not-allowed opacity-60"
                    : "cursor-pointer hover:-translate-y-0.5 hover:bg-blue-500 active:translate-y-0"
            }`}
        >
            {pending ? (
                <>
                    <SpinnerMini />
                    در حال ثبت
                </>
            ) : (
                "ثبت قرارداد"
            )}
        </button>
    );
}

export default function ContractForm({ users = [] }) {
    const [state, formAction, pending] = useActionState(createContractAction, {
        ok: null,
        message: "",
        ts: null,
        errors: null,
    });

    return (
        <ContractFormInner
            users={users}
            formAction={formAction}
            state={state}
            pending={pending}
        />
    );
}
