// app/dashboard/contracts/new/ContractForm.jsx
"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import Image from "next/image";
import CustomSelect from "@/app/components/CustomSelect";
import PersianDatePicker from "@/app/components/PersianDatePicker";
import SpinnerMini from "@/app/components/SpinnerMini";
import MoneyInput from "@/app/components/MoneyInput";
import { toast } from "@/app/components/toast";
import { IoStarSharp } from "react-icons/io5";
import {
    FaChevronDown,
    FaCheck,
    FaIdCard,
    FaPhoneAlt,
    FaUser,
} from "react-icons/fa";
import { createContractAction } from "./actions";

const labelClass = "flex gap-1 text-[1rem] font-medium";
const inputClass =
    "w-full h-[50px] border rounded-md px-3 py-2 text-sm bg-transparent outline-none focus:ring-1 transition-all duration-300 placeholder:text-[0.8rem] border-night-700/10 dark:border-cream-50/10 focus:ring-night-700/50 dark:focus:ring-cream-50/30";
const sectionClass =
    "flex flex-col gap-4 rounded-lg border border-night-700/10 dark:border-cream-50/10 p-4";
const sectionTitleClass =
    "text-sm font-semibold text-night-700/60 dark:text-cream-50/60";

const serviceLevelOptions = [
    { value: "standard", label: "استاندارد" },
    { value: "advanced", label: "پیشرفته" },
    { value: "gold", label: "طلایی" },
    { value: "other", label: "سایر" },
];

const usageTypeOptions = [
    { value: "residential", label: "مسکونی" },
    { value: "commercial", label: "تجاری" },
    { value: "government", label: "دولتی" },
];

const doorTypeOptions = [
    { value: "automatic", label: "اتوماتیک" },
    { value: "semi_automatic", label: "نیمه‌اتوماتیک" },
];

function RequiredStar() {
    return (
        <IoStarSharp className="w-2 h-2 text-amber-600 dark:text-amber-500" />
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

// آواتار کاربر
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

// دراپ‌داون با سرچ (کلاینتی) — بازطراحی‌شده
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
                            ? "border-red-500 focus:ring-red-500/50"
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
                                {selected.national_id
                                    ? `کد ملی: ${selected.national_id}`
                                    : selected.phone || "—"}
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
                                        {/* آواتار */}
                                        <UserAvatar
                                            user={u}
                                            size="md"
                                        />

                                        {/* نام + بج نقش */}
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
                                            {/* کد ملی + تلفن — ستونی زیر هم، کم‌رنگ‌تر، سمت چپ */}
                                            <div className="mt-1 flex flex-col gap-0.5 text-[11px] text-night-700/55 dark:text-cream-50/55">
                                                {u.national_id && (
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <FaIdCard className="h-2.5 w-2.5 opacity-60" />
                                                        <span dir="ltr">
                                                            {u.national_id}
                                                        </span>
                                                    </span>
                                                )}
                                                {u.phone && (
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <FaPhoneAlt className="h-2.5 w-2.5 opacity-60" />
                                                        <span dir="ltr">
                                                            {u.phone}
                                                        </span>
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* تیک انتخاب */}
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

export default function ContractForm({ users = [] }) {
    const [state, formAction] = useActionState(createContractAction, {
        ok: null,
        message: "",
        ts: null,
    });

    const [selectedUserId, setSelectedUserId] = useState("");
    const [startDate, setStartDate] = useState(state.values?.start_date || "");
    const [endDate, setEndDate] = useState(state.values?.end_date || "");
    const [serviceLevel, setServiceLevel] = useState(
        state.values?.service_level || "standard",
    );
    const [unitPrice, setUnitPrice] = useState("");
    const [monthlyTotal, setMonthlyTotal] = useState("");
    const [totalAmount, setTotalAmount] = useState("");
    const [equipment, setEquipment] = useState([
        {
            device_type: "",
            quantity: 1,
            usage_type: "residential",
            capacity_persons: "",
            capacity_kg: "",
            stops_count: "",
            door_type: "automatic",
        },
    ]);

    function updateEquipment(index, field, value) {
        setEquipment((prev) =>
            prev.map((item, i) =>
                i === index ? { ...item, [field]: value } : item,
            ),
        );
    }

    useEffect(() => {
        if (state.message && state.ts) {
            state.ok
                ? toast.success(state.message)
                : toast.error(state.message);
        }
    }, [state.ts, state.ok, state.message]);

    return (
        <form
            action={formAction}
            className="flex flex-col gap-5 max-w-3xl mx-auto my-6 px-3 sm:px-0 text-night-700 dark:text-cream-50"
        >
            {/* انتخاب کاربر */}
            <div className="flex flex-col gap-2">
                <label className={labelClass}>
                    &bull; کاربر <RequiredStar />
                </label>
                <UserSearchSelect
                    users={users}
                    value={selectedUserId}
                    onChange={setSelectedUserId}
                    error={state.errors?.user_id}
                />
                <input
                    type="hidden"
                    name="user_id"
                    value={selectedUserId}
                />
                {state.errors?.user_id && (
                    <span className="text-xs text-red-400">
                        {state.errors.user_id}
                    </span>
                )}
            </div>

            {/* مدت قرارداد */}
            <div className={sectionClass}>
                <h2 className={sectionTitleClass}>مدت قرارداد</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="flex flex-col gap-2">
                        <label className={labelClass}>&bull; تاریخ شروع</label>
                        <PersianDatePicker
                            name="start_date"
                            value={startDate}
                            onChange={setStartDate}
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <label className={labelClass}>&bull; تاریخ پایان</label>
                        <PersianDatePicker
                            name="end_date"
                            value={endDate}
                            onChange={setEndDate}
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <label
                            htmlFor="duration_months"
                            className={labelClass}
                        >
                            &bull; مدت (ماه)
                        </label>
                        <input
                            id="duration_months"
                            name="duration_months"
                            type="number"
                            placeholder="مثلاً: ۱۲"
                            className={inputClass}
                        />
                    </div>
                </div>
            </div>

            {/* سطح خدمات */}
            <div className="flex flex-col gap-2">
                <span className={labelClass}>&bull; سطح خدمات</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {serviceLevelOptions.map((opt) => {
                        const isSelected = serviceLevel === opt.value;
                        return (
                            <button
                                key={opt.value}
                                type="button"
                                onClick={() => setServiceLevel(opt.value)}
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
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            <div className="col-span-2 flex flex-col gap-2">
                                <label
                                    htmlFor={`device_type_${i}`}
                                    className="text-sm font-medium"
                                >
                                    نوع دستگاه
                                </label>
                                <input
                                    id={`device_type_${i}`}
                                    name={`device_type_${i}`}
                                    placeholder="نوع دستگاه را وارد کنید"
                                    className={inputClass}
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label
                                    htmlFor={`quantity_${i}`}
                                    className="text-sm font-medium"
                                >
                                    تعداد
                                </label>
                                <input
                                    id={`quantity_${i}`}
                                    name={`quantity_${i}`}
                                    type="number"
                                    defaultValue={1}
                                    className={inputClass}
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <span className="text-sm font-medium">
                                    کاربری
                                </span>
                                <CustomSelect
                                    name={`usage_type_${i}`}
                                    value={eq.usage_type || "residential"}
                                    onChange={(v) =>
                                        updateEquipment(i, "usage_type", v)
                                    }
                                    options={usageTypeOptions}
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label
                                    htmlFor={`capacity_persons_${i}`}
                                    className="text-sm font-medium"
                                >
                                    ظرفیت (نفر)
                                </label>
                                <input
                                    id={`capacity_persons_${i}`}
                                    name={`capacity_persons_${i}`}
                                    type="number"
                                    className={inputClass}
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label
                                    htmlFor={`capacity_kg_${i}`}
                                    className="text-sm font-medium"
                                >
                                    ظرفیت (کیلوگرم)
                                </label>
                                <input
                                    id={`capacity_kg_${i}`}
                                    name={`capacity_kg_${i}`}
                                    type="number"
                                    className={inputClass}
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label
                                    htmlFor={`stops_count_${i}`}
                                    className="text-sm font-medium"
                                >
                                    تعداد توقف
                                </label>
                                <input
                                    id={`stops_count_${i}`}
                                    name={`stops_count_${i}`}
                                    type="number"
                                    className={inputClass}
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <span className="text-sm font-medium">
                                    نوع درب
                                </span>
                                <CustomSelect
                                    name={`door_type_${i}`}
                                    value={eq.door_type || "automatic"}
                                    onChange={(v) =>
                                        updateEquipment(i, "door_type", v)
                                    }
                                    options={doorTypeOptions}
                                />
                            </div>
                        </div>
                    </div>
                ))}
                <button
                    type="button"
                    onClick={() =>
                        setEquipment((prev) => [
                            ...prev,
                            {
                                device_type: "",
                                quantity: 1,
                                usage_type: "residential",
                                capacity_persons: "",
                                capacity_kg: "",
                                stops_count: "",
                                door_type: "automatic",
                            },
                        ])
                    }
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
                <h2 className={sectionTitleClass}>مبالغ</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="flex flex-col gap-2">
                        <label
                            htmlFor="unit_price"
                            className={labelClass}
                        >
                            &bull; قیمت واحد{" "}
                            <span className="text-xs text-amber-600 dark:text-amber-300">
                                (ریال)
                            </span>
                        </label>
                        <MoneyInput
                            id="unit_price"
                            name="unit_price"
                            value={unitPrice}
                            onChange={setUnitPrice}
                            className={inputClass}
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <label
                            htmlFor="discount_percent"
                            className={labelClass}
                        >
                            &bull; تخفیف{" "}
                            <span className="text-xs text-amber-600 dark:text-amber-300">
                                (٪)
                            </span>
                        </label>
                        <input
                            id="discount_percent"
                            name="discount_percent"
                            type="number"
                            className={inputClass}
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <label
                            htmlFor="monthly_total"
                            className={labelClass}
                        >
                            &bull; کل ماهیانه{" "}
                            <span className="text-xs text-amber-600 dark:text-amber-300">
                                (ریال)
                            </span>
                        </label>
                        <MoneyInput
                            id="monthly_total"
                            name="monthly_total"
                            value={monthlyTotal}
                            onChange={setMonthlyTotal}
                            className={inputClass}
                        />
                    </div>
                </div>
                <div className="flex flex-col gap-2">
                    <label
                        htmlFor="total_amount"
                        className={labelClass}
                    >
                        &bull; مبلغ کل قرارداد{" "}
                        <span className="text-xs text-amber-600 dark:text-amber-300">
                            (ریال)
                        </span>
                    </label>
                    <MoneyInput
                        id="total_amount"
                        name="total_amount"
                        value={totalAmount}
                        onChange={setTotalAmount}
                        className={inputClass}
                    />
                </div>
            </div>

            <SubmitButton />
        </form>
    );
}
