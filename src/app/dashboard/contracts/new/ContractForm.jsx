// app/dashboard/contracts/new/ContractForm.jsx
"use client";

import CustomSelect from "@/app/components/CustomSelect";
import MoneyInput from "@/app/components/MoneyInput";
import PersianDatePicker from "@/app/components/PersianDatePicker";
import PersianNumber from "@/app/components/PersianNumber";
import SpinnerMini from "@/app/components/SpinnerMini";
import { toast } from "@/app/components/toast";
import Image from "next/image";
import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { FaCheck, FaChevronDown, FaIdCard, FaPhoneAlt } from "react-icons/fa";
import { IoStarSharp } from "react-icons/io5";
import { createContractAction } from "./actions";

const labelClass = "flex gap-1 text-[1rem] font-medium";
const inputClass =
    "w-full h-[50px] border rounded-md px-3 py-2 text-sm bg-transparent outline-none focus:ring-1 transition-all duration-300 placeholder:text-[0.8rem] border-night-700/10 dark:border-cream-50/10 focus:ring-night-700/50 dark:focus:ring-cream-50/30";
const inputErrorClass =
    "border-red-500 focus:ring-red-500/50 dark:border-red-500/70";
const sectionClass =
    "flex flex-col gap-4 rounded-lg border border-night-700/10 dark:border-cream-50/10 p-4";
const sectionTitleClass =
    "text-sm bg-cream-100 dark:bg-night-800 border border-rose-400/40 dark:border-night-700/50  w-full p-2 rounded-sm text-night-700/60 dark:text-cream-50/60";

const serviceLevelOptions = [
    { value: "standard", label: "استاندارد" },
    { value: "advanced", label: "پیشرفته" },
    { value: "gold", label: "طلایی" },
    { value: "other", label: "سایر" },
];

const usageTypeOptions = [
    { value: "residential", label: "مسکونی" },
    { value: "commercial", label: "تجاری" },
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

function RequiredStar() {
    return (
        <IoStarSharp className="w-2 h-2 text-amber-600 dark:text-amber-500" />
    );
}

function FieldError({ error }) {
    return (
        <div className="min-h-[18px] mt-0.5">
            {error && (
                <p className="text-[11px] font-medium text-red-500 dark:text-red-400">
                    {error}
                </p>
            )}
        </div>
    );
}

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <button
            type="submit"
            disabled={pending}
            className={`px-4 py-1.5 rounded-sm text-[1rem] font-medium text-blue-500 border border-blue-600/30 bg-blue-600/15 shadow-sm transition-all duration-200 ${
                pending
                    ? "grayscale cursor-not-allowed"
                    : "cursor-pointer hover:-translate-y-0.5"
            }`}
        >
            {pending ? (
                <span className="flex items-center justify-center gap-2">
                    <SpinnerMini />
                    در حال ثبت
                </span>
            ) : (
                "ثبت قرارداد"
            )}
        </button>
    );
}

function UserAvatar({ user, size = "md" }) {
    const sizeCls = size === "sm" ? "h-8 w-8 text-xs" : "h-11 w-11 text-sm";
    const initial = user?.first_name?.charAt(0) || "?";
    return (
        <span
            className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-sky-700/40 bg-sky-100 font-bold text-sky-700 dark:bg-sky-500/20 dark:text-sky-300 ${sizeCls}`}
        >
            {user?.avatar_url ? (
                <Image
                    src={user.avatar_url}
                    alt=""
                    fill
                    className="object-cover"
                />
            ) : (
                <span aria-hidden="true">{initial}</span>
            )}
        </span>
    );
}

function UserSearchSelect({ users, value, onChange, error }) {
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
        >
            <button
                type="button"
                onClick={() => setOpen((p) => !p)}
                className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-md border transition-all duration-300 outline-none focus:ring-1
                    ${
                        error
                            ? inputErrorClass
                            : "border-night-700/10 dark:border-cream-50/10 focus:ring-blue-500/50 hover:border-night-700/30 dark:hover:border-cream-50/30"
                    }
                    ${
                        open
                            ? "bg-cream-100 dark:bg-night-800 ring-2 ring-blue-500/20"
                            : "bg-transparent"
                    }
                    text-night-700 dark:text-cream-50
                `}
            >
                {selected ? (
                    <span className="flex min-w-0 items-center gap-3">
                        <UserAvatar
                            user={selected}
                            size="sm"
                        />
                        <span className="min-w-0 flex flex-col text-right">
                            <span className="truncate text-sm font-medium text-night-900 dark:text-cream-50">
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
                        انتخاب کاربر...
                    </span>
                )}
                <span className="border border-amber-800/30 dark:border-white/20 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-800/10 text-night-700/70 dark:bg-night-700 dark:text-cream-50/70">
                    <FaChevronDown
                        className={`w-3 h-3 transition-transform duration-300 ${
                            open
                                ? "rotate-180 text-blue-500"
                                : "text-night-700/40 dark:text-cream-50/40"
                        }`}
                    />
                </span>
            </button>

            {open && (
                <div className="absolute z-50 w-full mt-1.5 bg-white dark:bg-night-800 border border-night-700/10 dark:border-cream-50/10 rounded-lg shadow-xl overflow-hidden">
                    <div className="p-2 border-b border-night-700/10 dark:border-cream-50/10">
                        <input
                            autoFocus
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="جستجو بر اساس نام، کد ملی یا تلفن..."
                            className="w-full border rounded-md px-3 py-2 text-sm bg-transparent outline-none focus:ring-1 border-night-700/10 dark:border-cream-50/10 focus:ring-blue-500/50"
                        />
                    </div>
                    <ul className="max-h-80 overflow-y-auto py-1">
                        {filtered.length === 0 && (
                            <li className="px-3 py-6 text-center text-sm text-night-700/50 dark:text-cream-50/50">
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
                                <li key={u.id}>
                                    <button
                                        type="button"
                                        onClick={() => pick(u)}
                                        className={`w-full flex items-center gap-3 px-3 py-1.5 text-right transition-colors duration-150 ${
                                            isSelected
                                                ? "bg-blue-50 dark:bg-blue-900/30"
                                                : "hover:bg-cream-100 dark:hover:bg-night-700"
                                        }`}
                                    >
                                        <UserAvatar
                                            user={u}
                                            size="md"
                                        />

                                        <div className="min-w-0 flex w-full">
                                            <div className="flex items-center gap-2 w-full">
                                                <span
                                                    className={`truncate text-sm font-medium ${
                                                        isSelected
                                                            ? "text-blue-700 dark:text-blue-300"
                                                            : "text-night-900 dark:text-cream-50"
                                                    }`}
                                                >
                                                    {fullName}
                                                </span>
                                                {u.job_title && (
                                                    <span className="truncate rounded-sm border border-night-700/20 bg-night-700/5 px-1.5 py-0.5 text-[10px] text-night-700/70 dark:border-cream-50/20 dark:bg-cream-50/5 dark:text-cream-50/70">
                                                        {u.job_title}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="mt-1 flex flex-col gap-0.5 text-[11px] text-night-700/55 dark:text-cream-50/55">
                                                {u.national_id && (
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <FaIdCard className="h-2.5 w-2.5 opacity-60" />
                                                        <span dir="ltr">
                                                            <PersianNumber
                                                                value={
                                                                    u.national_id
                                                                }
                                                            />
                                                        </span>
                                                    </span>
                                                )}
                                                {u.phone && (
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <FaPhoneAlt className="h-2.5 w-2.5 opacity-60" />
                                                        <span dir="ltr">
                                                            <PersianNumber
                                                                value={u.phone}
                                                            />
                                                        </span>
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {isSelected && (
                                            <FaCheck className="h-3 w-3 text-blue-600 dark:text-blue-400 shrink-0" />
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

function ContractFormInner({ users, formAction, state }) {
    const { pending } = useFormStatus();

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
        Number(unitPrice || 0) - Number(discountAmount || 0),
    );

    const discountTooHigh =
        Number(discountAmount || 0) > Number(unitPrice || 0) &&
        Number(discountAmount || 0) > 0;

    function updateEquipment(index, field, value) {
        setEquipment((prev) =>
            prev.map((item, i) =>
                i === index ? { ...item, [field]: value } : item,
            ),
        );
        clearError(`equipment_${index}_${field}`);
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
        setServiceLevel("standard");
        setOtherServiceLevel("");
        setAddress("");
        setUnitPrice("");
        setDiscountAmount("");
        setEquipment([emptyEquipment()]);
        setErrors({});
    }

    function validate() {
        const errs = {};

        if (!selectedUserId) errs.user_id = "این فیلد الزامی است";
        if (!startDate) errs.start_date = "این فیلد الزامی است";
        if (!endDate) errs.end_date = "این فیلد الزامی است";
        if (!durationMonths || Number(durationMonths) <= 0)
            errs.duration_months = "این فیلد الزامی است";
        if (!serviceLevel) errs.service_level = "این فیلد الزامی است";
        if (serviceLevel === "other" && !otherServiceLevel)
            errs.other_service_level = "این فیلد الزامی است";
        if (!address || address.trim() === "")
            errs.address = "این فیلد الزامی است";
        if (!unitPrice || Number(unitPrice) <= 0)
            errs.unit_price = "این فیلد الزامی است";

        if (discountTooHigh) {
            errs.discount_amount = "تخفیف نمی‌تواند بیشتر از قیمت واحد باشد";
        }

        equipment.forEach((eq, i) => {
            if (!eq.device_type || eq.device_type.trim() === "") {
                errs[`equipment_${i}_device_type`] = "این فیلد الزامی است";
            }
            if (!eq.quantity || Number(eq.quantity) <= 0) {
                errs[`equipment_${i}_quantity`] = "این فیلد الزامی است";
            }
            if (!eq.usage_type) {
                errs[`equipment_${i}_usage_type`] = "این فیلد الزامی است";
            }
            if (!eq.capacity_persons || Number(eq.capacity_persons) <= 0) {
                errs[`equipment_${i}_capacity_persons`] = "این فیلد الزامی است";
            }
            if (!eq.capacity_kg || Number(eq.capacity_kg) <= 0) {
                errs[`equipment_${i}_capacity_kg`] = "این فیلد الزامی است";
            }
            if (!eq.stops_count || Number(eq.stops_count) <= 0) {
                errs[`equipment_${i}_stops_count`] = "این فیلد الزامی است";
            }
            if (!eq.door_type) {
                errs[`equipment_${i}_door_type`] = "این فیلد الزامی است";
            }
        });

        return errs;
    }

    function handleSubmit(e) {
        e.preventDefault();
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
        formAction(formData);
    }

    // هنگام شروع ارسال: مقادیر خالی بشن (فرم بلافاصله خالی می‌شه)
    useEffect(() => {
        if (pending) resetForm();
    }, [pending]);

    // نمایش نتیجه‌ی سرور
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

    return (
        <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-5 max-w-3xl mx-auto my-6 px-3 sm:px-0 text-night-700 dark:text-cream-50"
        >
            {/* wrapper با blur/opacity/inert هنگام pending */}
            <div
                inert={pending ? "" : undefined}
                aria-busy={pending}
                className={`flex flex-col gap-5 transition-all duration-300 ${
                    pending
                        ? "opacity-40 blur-[1px] grayscale pointer-events-none select-none"
                        : "opacity-100 blur-0 grayscale-0"
                }`}
            >
                {/* انتخاب کاربر */}
                <div
                    className="flex flex-col gap-2"
                    data-error-key="user_id"
                >
                    <label className={labelClass}>
                        &bull; کاربر <RequiredStar />
                    </label>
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
                    <FieldError error={errors.user_id} />
                </div>

                {/* مدت قرارداد */}
                <div className={sectionClass}>
                    <h2 className={sectionTitleClass}>بخش مدت قرارداد</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
                        <div
                            className="flex flex-col gap-2"
                            data-error-key="start_date"
                        >
                            <label className={labelClass}>
                                &bull; تاریخ شروع <RequiredStar />
                            </label>
                            <div
                                className={
                                    errors.start_date ? "rounded-md" : ""
                                }
                            >
                                <PersianDatePicker
                                    name="start_date"
                                    value={startDate}
                                    onChange={(v) => {
                                        setStartDate(v);
                                        clearError("start_date");
                                    }}
                                />
                            </div>
                            <FieldError error={errors.start_date} />
                        </div>

                        <div
                            className="flex flex-col gap-2"
                            data-error-key="end_date"
                        >
                            <label className={labelClass}>
                                &bull; تاریخ پایان <RequiredStar />
                            </label>
                            <PersianDatePicker
                                name="end_date"
                                value={endDate}
                                onChange={(v) => {
                                    setEndDate(v);
                                    clearError("end_date");
                                }}
                            />
                            <FieldError error={errors.end_date} />
                        </div>

                        <div
                            className="flex flex-col gap-2"
                            data-error-key="duration_months"
                        >
                            <label
                                htmlFor="duration_months"
                                className={labelClass}
                            >
                                &bull; مدت (ماه) <RequiredStar />
                            </label>
                            <input
                                id="duration_months"
                                name="duration_months"
                                type="number"
                                value={durationMonths}
                                onChange={(e) => {
                                    setDurationMonths(e.target.value);
                                    clearError("duration_months");
                                }}
                                placeholder="مثلاً: ۱۲"
                                className={`${inputClass} ${
                                    errors.duration_months
                                        ? inputErrorClass
                                        : ""
                                }`}
                            />
                            <FieldError error={errors.duration_months} />
                        </div>
                    </div>
                </div>

                {/* سطح خدمات */}
                <div
                    className="flex flex-col gap-2"
                    data-error-key="service_level"
                >
                    <span className={labelClass}>
                        &bull; سطح خدمات <RequiredStar />
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {serviceLevelOptions.map((opt) => {
                            const isSelected = serviceLevel === opt.value;
                            return (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => {
                                        setServiceLevel(opt.value);
                                        clearError("service_level");
                                    }}
                                    aria-pressed={isSelected}
                                    className={`rounded-md px-3 py-2.5 border text-sm font-medium transition-all duration-300 ${
                                        isSelected
                                            ? "border-blue-500 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400"
                                            : "border-night-700/10 dark:border-cream-50/10 hover:border-blue-500/40 hover:bg-blue-50/40 dark:hover:bg-blue-500/5"
                                    }`}
                                >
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

                {/* سطح خدمات دیگر */}
                {serviceLevel === "other" && (
                    <div
                        className="flex flex-col gap-2"
                        data-error-key="other_service_level"
                    >
                        <label
                            htmlFor="other_service_level"
                            className={labelClass}
                        >
                            &bull; توضیح سطح خدمات <RequiredStar />
                        </label>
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
                            className={`${inputClass} ${
                                errors.other_service_level
                                    ? inputErrorClass
                                    : ""
                            }`}
                        />
                        <FieldError error={errors.other_service_level} />
                    </div>
                )}

                {/* آدرس */}
                <div className={sectionClass}>
                    <h2 className={sectionTitleClass}>بخش آدرس</h2>
                    <div
                        className="flex flex-col gap-2"
                        data-error-key="address"
                    >
                        <label
                            htmlFor="address"
                            className={labelClass}
                        >
                            &bull; آدرس قرارداد <RequiredStar />
                        </label>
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
                            className={`${inputClass} h-auto py-2.5 resize-none ${
                                errors.address ? inputErrorClass : ""
                            }`}
                        />
                        <FieldError error={errors.address} />
                    </div>
                </div>

                {/* تجهیزات */}
                <div className="flex flex-col gap-3">
                    <span className={labelClass}>&bull; تجهیزات</span>
                    {equipment.map((eq, i) => (
                        <div
                            key={i}
                            className={sectionClass}
                        >
                            <h3 className={sectionTitleClass}>
                                دستگاه {(i + 1).toLocaleString("fa-IR")}
                            </h3>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-start">
                                <div
                                    className="col-span-2 flex flex-col gap-2"
                                    data-error-key={`equipment_${i}_device_type`}
                                >
                                    <label
                                        htmlFor={`device_type_${i}`}
                                        className="flex items-center gap-1 text-sm font-medium"
                                    >
                                        نوع دستگاه <RequiredStar />
                                    </label>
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
                                        className={`${inputClass} ${
                                            errors[`equipment_${i}_device_type`]
                                                ? inputErrorClass
                                                : ""
                                        }`}
                                    />
                                    <FieldError
                                        error={
                                            errors[`equipment_${i}_device_type`]
                                        }
                                    />
                                </div>

                                <div
                                    className="flex flex-col gap-2"
                                    data-error-key={`equipment_${i}_quantity`}
                                >
                                    <label
                                        htmlFor={`quantity_${i}`}
                                        className="flex items-center gap-1 text-sm font-medium"
                                    >
                                        تعداد <RequiredStar />
                                    </label>
                                    <input
                                        id={`quantity_${i}`}
                                        name={`quantity_${i}`}
                                        type="number"
                                        value={eq.quantity}
                                        onChange={(e) =>
                                            updateEquipment(
                                                i,
                                                "quantity",
                                                e.target.value,
                                            )
                                        }
                                        className={`${inputClass} ${
                                            errors[`equipment_${i}_quantity`]
                                                ? inputErrorClass
                                                : ""
                                        }`}
                                    />
                                    <FieldError
                                        error={
                                            errors[`equipment_${i}_quantity`]
                                        }
                                    />
                                </div>

                                <div
                                    className="flex flex-col gap-2"
                                    data-error-key={`equipment_${i}_usage_type`}
                                >
                                    <span className="flex items-center gap-1 text-sm font-medium">
                                        کاربری <RequiredStar />
                                    </span>
                                    <CustomSelect
                                        name={`usage_type_${i}`}
                                        value={eq.usage_type || "residential"}
                                        onChange={(v) =>
                                            updateEquipment(i, "usage_type", v)
                                        }
                                        options={usageTypeOptions}
                                        error={
                                            errors[`equipment_${i}_usage_type`]
                                        }
                                    />
                                    <FieldError
                                        error={
                                            errors[`equipment_${i}_usage_type`]
                                        }
                                    />
                                </div>

                                <div
                                    className="flex flex-col gap-2"
                                    data-error-key={`equipment_${i}_capacity_persons`}
                                >
                                    <label
                                        htmlFor={`capacity_persons_${i}`}
                                        className="flex items-center gap-1 text-sm font-medium"
                                    >
                                        ظرفیت (نفر) <RequiredStar />
                                    </label>
                                    <input
                                        id={`capacity_persons_${i}`}
                                        name={`capacity_persons_${i}`}
                                        type="number"
                                        value={eq.capacity_persons}
                                        onChange={(e) =>
                                            updateEquipment(
                                                i,
                                                "capacity_persons",
                                                e.target.value,
                                            )
                                        }
                                        className={`${inputClass} ${
                                            errors[
                                                `equipment_${i}_capacity_persons`
                                            ]
                                                ? inputErrorClass
                                                : ""
                                        }`}
                                    />
                                    <FieldError
                                        error={
                                            errors[
                                                `equipment_${i}_capacity_persons`
                                            ]
                                        }
                                    />
                                </div>

                                <div
                                    className="flex flex-col gap-2"
                                    data-error-key={`equipment_${i}_capacity_kg`}
                                >
                                    <label
                                        htmlFor={`capacity_kg_${i}`}
                                        className="flex items-center gap-1 text-sm font-medium"
                                    >
                                        ظرفیت (کیلوگرم) <RequiredStar />
                                    </label>
                                    <input
                                        id={`capacity_kg_${i}`}
                                        name={`capacity_kg_${i}`}
                                        type="number"
                                        value={eq.capacity_kg}
                                        onChange={(e) =>
                                            updateEquipment(
                                                i,
                                                "capacity_kg",
                                                e.target.value,
                                            )
                                        }
                                        className={`${inputClass} ${
                                            errors[`equipment_${i}_capacity_kg`]
                                                ? inputErrorClass
                                                : ""
                                        }`}
                                    />
                                    <FieldError
                                        error={
                                            errors[`equipment_${i}_capacity_kg`]
                                        }
                                    />
                                </div>

                                <div
                                    className="flex flex-col gap-2"
                                    data-error-key={`equipment_${i}_stops_count`}
                                >
                                    <label
                                        htmlFor={`stops_count_${i}`}
                                        className="flex items-center gap-1 text-sm font-medium"
                                    >
                                        تعداد توقف <RequiredStar />
                                    </label>
                                    <input
                                        id={`stops_count_${i}`}
                                        name={`stops_count_${i}`}
                                        type="number"
                                        value={eq.stops_count}
                                        onChange={(e) =>
                                            updateEquipment(
                                                i,
                                                "stops_count",
                                                e.target.value,
                                            )
                                        }
                                        className={`${inputClass} ${
                                            errors[`equipment_${i}_stops_count`]
                                                ? inputErrorClass
                                                : ""
                                        }`}
                                    />
                                    <FieldError
                                        error={
                                            errors[`equipment_${i}_stops_count`]
                                        }
                                    />
                                </div>

                                <div
                                    className="flex flex-col gap-2"
                                    data-error-key={`equipment_${i}_door_type`}
                                >
                                    <span className="flex items-center gap-1 text-sm font-medium">
                                        نوع درب <RequiredStar />
                                    </span>
                                    <CustomSelect
                                        name={`door_type_${i}`}
                                        value={eq.door_type || "automatic"}
                                        onChange={(v) =>
                                            updateEquipment(i, "door_type", v)
                                        }
                                        options={doorTypeOptions}
                                        error={
                                            errors[`equipment_${i}_door_type`]
                                        }
                                    />
                                    <FieldError
                                        error={
                                            errors[`equipment_${i}_door_type`]
                                        }
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                    <button
                        type="button"
                        onClick={addEquipment}
                        className="w-full rounded-md border border-dashed border-blue-500/40 py-2.5 text-sm font-medium text-blue-600 dark:text-blue-400 transition-all duration-300 hover:bg-blue-50/40 dark:hover:bg-blue-500/5 cursor-pointer"
                    >
                        + افزودن تجهیز
                    </button>
                    <input
                        type="hidden"
                        name="equipment_count"
                        value={equipment.length}
                    />
                </div>

                {/* مبالغ */}
                <div className={sectionClass}>
                    <h2 className={sectionTitleClass}>بخش مبالغ</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                        <div
                            className="flex flex-col gap-2"
                            data-error-key="unit_price"
                        >
                            <label
                                htmlFor="unit_price"
                                className={labelClass}
                            >
                                &bull; قیمت واحد <RequiredStar />{" "}
                                <span className="text-xs text-amber-600 dark:text-amber-300">
                                    (ریال)
                                </span>
                            </label>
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
                                className={`${inputClass} ${
                                    errors.unit_price ? inputErrorClass : ""
                                }`}
                            />
                            <FieldError error={errors.unit_price} />
                        </div>

                        <div
                            className="flex flex-col gap-2"
                            data-error-key="discount_amount"
                        >
                            <label
                                htmlFor="discount_amount"
                                className={labelClass}
                            >
                                &bull; تخفیف{" "}
                                <span className="text-xs text-amber-600 dark:text-amber-300">
                                    (ریال)
                                </span>
                            </label>
                            <MoneyInput
                                id="discount_amount"
                                name="discount_amount"
                                value={discountAmount}
                                onChange={(v) => {
                                    setDiscountAmount(v);
                                    clearError("discount_amount");
                                }}
                                className={`${inputClass} ${
                                    discountTooHigh || errors.discount_amount
                                        ? inputErrorClass
                                        : ""
                                }`}
                            />
                            <FieldError
                                error={
                                    discountTooHigh
                                        ? "تخفیف نمی‌تواند بیشتر از قیمت واحد باشد"
                                        : errors.discount_amount
                                }
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className={labelClass}>
                            &bull; مبلغ کل قرارداد{" "}
                            <span className="text-xs text-amber-600 dark:text-amber-300">
                                (ریال)
                            </span>
                        </label>
                        <div className="flex items-center justify-between rounded-lg border border-amber-600/30 bg-amber-500/10 px-4 py-3 dark:border-amber-500/30 dark:bg-amber-500/5">
                            <span className="font-bold text-amber-800 dark:text-amber-300">
                                {computedTotal.toLocaleString("fa-IR")} ریال
                            </span>
                        </div>
                        {/* توجه: این مقدار در سرور بازمحاسبه می‌شود */}
                        <input
                            type="hidden"
                            name="total_amount"
                            value={computedTotal}
                        />
                    </div>
                </div>
            </div>
            {/* پایان wrapper با blur */}

            <SubmitButton />
        </form>
    );
}

export default function ContractForm({ users = [] }) {
    const [state, formAction] = useActionState(createContractAction, {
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
        />
    );
}
