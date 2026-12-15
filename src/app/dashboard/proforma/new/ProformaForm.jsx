// app/dashboard/proforma/new/ProformaForm.jsx
"use client";

import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import SpinnerMini from "@/app/components/SpinnerMini";
import MoneyInput from "@/app/components/MoneyInput";
import CustomSelect from "@/app/components/CustomSelect";
import ContractSelect from "@/app/components/ContractSelect";
import { toast } from "@/app/components/toast";
import { IoStarSharp } from "react-icons/io5";
import { FaPlus, FaTrashAlt, FaInfoCircle } from "react-icons/fa";
import { createProformaAction } from "./actions";

const labelClass = "flex gap-1 text-[1rem] font-medium";
const inputClass =
    "w-full h-[50px] border rounded-md px-3 py-2 text-sm bg-transparent outline-none focus:ring-1 transition-all duration-300 placeholder:text-[0.8rem] border-night-700/10 dark:border-cream-50/10 focus:ring-night-700/50 dark:focus:ring-cream-50/30";
const sectionClass =
    "flex flex-col gap-4 rounded-lg border border-night-700/10 dark:border-cream-50/10 p-4";

const ITEM_TYPES = [
    { value: "service", label: "خدمات" },
    { value: "part", label: "قطعه" },
    { value: "periodic_service", label: "سرویس دوره‌ای" },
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
                "ثبت پیش‌فاکتور"
            )}
        </button>
    );
}

function ItemRow({ index, item, onChange, onRemove, canRemove }) {
    return (
        <div className="grid grid-cols-1 gap-3 rounded-lg border border-night-700/10 bg-cream-50 p-3 sm:grid-cols-12 dark:border-cream-50/10 dark:bg-night-900">
            <div className="sm:col-span-3">
                <label className="mb-1 flex gap-1 text-xs font-medium text-night-700/80 dark:text-cream-50/80">
                    &bull; نوع
                    <IoStarSharp className="w-2 h-2 text-amber-600 dark:text-amber-500" />
                </label>
                <CustomSelect
                    name={`item_type_${index}`}
                    value={item.item_type}
                    onChange={(v) => onChange(index, "item_type", v)}
                    options={ITEM_TYPES}
                    placeholder="انتخاب نوع"
                />
            </div>

            <div className="sm:col-span-5">
                <label className="mb-1 block text-xs text-night-700/60 dark:text-cream-50/60">
                    عنوان
                </label>
                <input
                    type="text"
                    name={`item_title_${index}`}
                    value={item.title}
                    onChange={(e) => onChange(index, "title", e.target.value)}
                    placeholder="اختیاری — مثلاً: سرویس کامل آسانسور"
                    className={inputClass}
                />
            </div>

            <div className="sm:col-span-3">
                <label className="mb-1 flex gap-1 text-xs font-medium text-night-700/80 dark:text-cream-50/80">
                    &bull; مبلغ (ریال)
                    <IoStarSharp className="w-2 h-2 text-amber-600 dark:text-amber-500" />
                </label>
                <MoneyInput
                    name={`item_amount_${index}`}
                    value={item.amount}
                    onChange={(v) => onChange(index, "amount", v)}
                    className={inputClass}
                />
            </div>

            <div className="flex items-end sm:col-span-1">
                <button
                    type="button"
                    onClick={() => onRemove(index)}
                    disabled={!canRemove}
                    aria-label="حذف سطر"
                    className={`flex h-[50px] w-full items-center justify-center rounded-md border transition-colors ${
                        canRemove
                            ? "border-rose-600/30 bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 dark:text-rose-300"
                            : "cursor-not-allowed border-night-700/10 bg-night-700/5 text-night-700/30 dark:border-cream-50/10 dark:bg-cream-50/5 dark:text-cream-50/30"
                    }`}
                >
                    <FaTrashAlt className="h-4 w-4" />
                </button>
            </div>
        </div>
    );
}

export default function ProformaForm({ contracts = [] }) {
    const [state, formAction] = useActionState(createProformaAction, {
        ok: null,
        message: "",
        ts: null,
    });

    const [contractId, setContractId] = useState("");
    const [items, setItems] = useState([
        { item_type: "", title: "", amount: "" },
    ]);

    const totalAmount = items.reduce((s, it) => s + Number(it.amount || 0), 0);

    function updateItem(index, field, value) {
        setItems((prev) =>
            prev.map((it, i) => (i === index ? { ...it, [field]: value } : it)),
        );
    }

    function addItem() {
        setItems((prev) => [...prev, { item_type: "", title: "", amount: "" }]);
    }

    function removeItem(index) {
        setItems((prev) => prev.filter((_, i) => i !== index));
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
            {/* انتخاب قرارداد */}
            <div className="flex flex-col gap-2">
                <label className={labelClass}>
                    &bull; قرارداد <RequiredStar />
                </label>
                <div className="flex items-start gap-2 rounded-md border border-blue-600/20 bg-blue-500/5 px-3 py-2 text-xs text-blue-700 dark:border-blue-500/30 dark:text-blue-300">
                    <FaInfoCircle className="mt-0.5 h-3 w-3 shrink-0" />
                    <span>
                        فقط قراردادهای <strong>فعال</strong> قابل انتخاب هستند.
                        برای صدور پیش‌فاکتور، ابتدا قرارداد را تایید کنید.
                    </span>
                </div>
                <ContractSelect
                    name="contract_id"
                    value={contractId}
                    onChange={setContractId}
                    contracts={contracts}
                    placeholder="انتخاب قرارداد فعال..."
                />
                {contracts.length === 0 && (
                    <p className="text-xs text-rose-500">
                        هیچ قرارداد فعالی وجود ندارد. ابتدا یک قرارداد ایجاد و
                        تایید کنید.
                    </p>
                )}
            </div>

            {/* عنوان */}
            <div className="flex flex-col gap-2">
                <label
                    htmlFor="title"
                    className={labelClass}
                >
                    &bull; عنوان پیش‌فاکتور
                </label>
                <input
                    id="title"
                    name="title"
                    type="text"
                    placeholder="مثلاً: پیش‌فاکتور تجهیزات"
                    className={inputClass}
                />
            </div>

            {/* آیتم‌ها */}
            <div className={sectionClass}>
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-night-700/60 dark:text-cream-50/60">
                        آیتم‌های پیش‌فاکتور
                    </h2>
                    <span className="text-xs text-night-700/60 dark:text-cream-50/60">
                        {items.length.toLocaleString("fa-IR")} سطر
                    </span>
                </div>

                <div className="flex flex-col gap-2">
                    {items.map((item, i) => (
                        <ItemRow
                            key={i}
                            index={i}
                            item={item}
                            onChange={updateItem}
                            onRemove={removeItem}
                            canRemove={items.length > 1}
                        />
                    ))}
                </div>

                <button
                    type="button"
                    onClick={addItem}
                    className="w-full rounded-md border border-dashed border-blue-500/40 py-2.5 text-sm font-medium text-blue-600 transition-all duration-300 hover:bg-blue-50/40 dark:text-blue-400 dark:hover:bg-blue-500/5"
                >
                    <span className="inline-flex items-center gap-1.5">
                        <FaPlus className="h-3 w-3" />
                        افزودن سطر
                    </span>
                </button>

                <input
                    type="hidden"
                    name="items_count"
                    value={items.length}
                />
            </div>

            {/* جمع کل */}
            <div className="flex items-center justify-between rounded-lg border border-amber-600/30 bg-amber-500/10 px-4 py-3 dark:border-amber-500/30 dark:bg-amber-500/5">
                <span className="text-sm font-medium text-amber-800 dark:text-amber-300">
                    جمع کل (ریال)
                </span>
                <span className="text-lg font-bold text-amber-800 dark:text-amber-300">
                    {totalAmount.toLocaleString("fa-IR")} ریال
                </span>
            </div>

            <SubmitButton />
        </form>
    );
}
