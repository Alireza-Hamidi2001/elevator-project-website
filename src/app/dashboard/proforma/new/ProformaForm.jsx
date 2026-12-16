// app/dashboard/proforma/new/ProformaForm.jsx
"use client";

import {
    useActionState,
    useEffect,
    useRef,
    useState,
    useTransition,
} from "react";
import { useRouter } from "next/navigation";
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
const inputErrorClass =
    "border-red-500 focus:ring-red-500/50 dark:border-red-500/70";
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

function ItemRow({
    index,
    item,
    onChange,
    onRemove,
    canRemove,
    errors,
    clearError,
    disabled,
}) {
    return (
        <div
            className={`grid grid-cols-1 gap-3 rounded-lg border border-night-700/10 bg-cream-50 p-3 sm:grid-cols-12 dark:border-cream-50/10 dark:bg-night-900 ${
                disabled ? "opacity-60 pointer-events-none" : ""
            }`}
        >
            <div
                className="sm:col-span-3"
                data-error-key={`item_${index}_type`}
            >
                <label className="mb-1 flex gap-1 text-xs font-medium text-night-700/80 dark:text-cream-50/80">
                    &bull; نوع
                    <IoStarSharp className="w-2 h-2 text-amber-600 dark:text-amber-500" />
                </label>
                <CustomSelect
                    name={`item_type_${index}`}
                    value={item.item_type}
                    onChange={(v) => {
                        onChange(index, "item_type", v);
                        clearError(`item_${index}_type`);
                    }}
                    options={ITEM_TYPES}
                    placeholder="انتخاب نوع"
                    error={errors[`item_${index}_type`]}
                />
                <FieldError error={errors[`item_${index}_type`]} />
            </div>

            <div
                className="sm:col-span-5"
                data-error-key={`item_${index}_title`}
            >
                <label className="mb-1 block text-xs text-night-700/60 dark:text-cream-50/60">
                    عنوان{" "}
                    <span className="text-[10px] text-night-700/40 dark:text-cream-50/40">
                        (اختیاری)
                    </span>
                </label>
                <input
                    type="text"
                    name={`item_title_${index}`}
                    value={item.title}
                    onChange={(e) => onChange(index, "title", e.target.value)}
                    placeholder="اختیاری — مثلاً: سرویس کامل آسانسور"
                    className={inputClass}
                />
                <FieldError />
            </div>

            <div
                className="sm:col-span-3"
                data-error-key={`item_${index}_amount`}
            >
                <label className="mb-1 flex gap-1 text-xs font-medium text-night-700/80 dark:text-cream-50/80">
                    &bull; مبلغ (ریال)
                    <IoStarSharp className="w-2 h-2 text-amber-600 dark:text-amber-500" />
                </label>
                <MoneyInput
                    name={`item_amount_${index}`}
                    value={item.amount}
                    onChange={(v) => {
                        onChange(index, "amount", v);
                        clearError(`item_${index}_amount`);
                    }}
                    className={`${inputClass} ${
                        errors[`item_${index}_amount`] ? inputErrorClass : ""
                    }`}
                />
                <FieldError error={errors[`item_${index}_amount`]} />
            </div>

            <div className="flex items-center sm:col-span-1">
                <button
                    type="button"
                    onClick={() => onRemove(index)}
                    disabled={!canRemove || disabled}
                    aria-label="حذف سطر"
                    className={`flex h-[50px] w-full items-center justify-center rounded-md  transition-colors ${
                        canRemove && !disabled
                            ? "text-rose-600 dark:text-rose-300"
                            : "cursor-not-allowedtext-night-700/30 dark:border-cream-50/10 dark:text-cream-50/30"
                    }`}
                >
                    <FaTrashAlt className="h-4 w-4" />
                </button>
            </div>
        </div>
    );
}

export default function ProformaForm({ contracts = [] }) {
    const router = useRouter();
    const [state, formAction] = useActionState(createProformaAction, {
        ok: null,
        message: "",
        ts: null,
        errors: null,
    });

    const [isPending, startTransition] = useTransition();
    const formRef = useRef(null);

    const [contractId, setContractId] = useState("");
    const [title, setTitle] = useState("");
    const [items, setItems] = useState([
        { item_type: "", title: "", amount: "" },
    ]);
    const [errors, setErrors] = useState({});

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
        setErrors((prev) => {
            const next = { ...prev };
            for (const k of Object.keys(next)) {
                if (
                    k.startsWith(`item_${index}_`) ||
                    k.startsWith(`item_${index + 1}_`)
                ) {
                    delete next[k];
                }
            }
            return next;
        });
    }

    function clearError(key) {
        setErrors((prev) => {
            if (!prev[key]) return prev;
            const next = { ...prev };
            delete next[key];
            return next;
        });
    }

    function validate() {
        const errs = {};

        if (!contractId) {
            errs.contract_id = "این فیلد الزامی است";
        }
        if (!title || title.trim() === "") {
            errs.title = "این فیلد الزامی است";
        }

        items.forEach((it, i) => {
            if (!it.item_type) {
                errs[`item_${i}_type`] = "این فیلد الزامی است";
            }
            if (!it.amount || Number(it.amount) <= 0) {
                errs[`item_${i}_amount`] = "این فیلد الزامی است";
            }
        });

        return errs;
    }

    function handleSubmit(e) {
        e.preventDefault();

        // اگه قبلاً در حال ارسال بود، دوباره نفرست
        if (isPending) return;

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
        startTransition(() => {
            formAction(formData);
        });
    }

    useEffect(() => {
        if (state.message && state.ts) {
            if (state.ok) {
                toast.success(state.message);
                // ریست فرم
                setContractId("");
                setTitle("");
                setItems([{ item_type: "", title: "", amount: "" }]);
                setErrors({});
                // هدایت به لیست پیش‌فاکتورها
                router.push("/dashboard/proforma");
            } else {
                toast.error(state.message);
            }
        }
        if (state.errors) {
            setErrors((prev) => ({ ...prev, ...state.errors }));
        }
    }, [state.ts, state.ok, state.message, state.errors, router]);

    return (
        <form
            ref={formRef}
            onSubmit={handleSubmit}
            noValidate
            className={`flex flex-col gap-5 max-w-3xl mx-auto my-6 px-3 sm:px-0 text-night-700 dark:text-cream-50 transition-opacity duration-200 ${
                isPending ? "opacity-60 pointer-events-none select-none" : ""
            }`}
        >
            {/* انتخاب قرارداد */}
            <div
                className="flex flex-col gap-2"
                data-error-key="contract_id"
            >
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
                    onChange={(v) => {
                        if (isPending) return;
                        setContractId(v);
                        clearError("contract_id");
                    }}
                    contracts={contracts}
                    placeholder="انتخاب قرارداد فعال..."
                    error={errors.contract_id}
                />
                {contracts.length === 0 && (
                    <p className="text-xs text-rose-400">
                        هیچ قرارداد فعالی وجود ندارد. ابتدا یک قرارداد ایجاد و
                        تایید کنید.
                    </p>
                )}
                <FieldError error={errors.contract_id} />
            </div>

            {/* عنوان */}
            <div
                className="flex flex-col gap-2"
                data-error-key="title"
            >
                <label
                    htmlFor="title"
                    className={labelClass}
                >
                    &bull; عنوان پیش‌فاکتور <RequiredStar />
                </label>
                <input
                    id="title"
                    name="title"
                    type="text"
                    value={title}
                    onChange={(e) => {
                        if (isPending) return;
                        setTitle(e.target.value);
                        clearError("title");
                    }}
                    placeholder="مثلاً: پیش‌فاکتور تجهیزات"
                    className={`${inputClass} ${
                        errors.title ? inputErrorClass : ""
                    }`}
                />
                <FieldError error={errors.title} />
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
                            errors={errors}
                            clearError={clearError}
                            disabled={isPending}
                        />
                    ))}
                </div>

                <button
                    type="button"
                    onClick={addItem}
                    disabled={isPending}
                    className={`w-full rounded-md border border-dashed border-blue-500/40 py-2.5 text-sm font-medium text-blue-600 transition-all duration-300 ${
                        isPending
                            ? "cursor-not-allowed opacity-50"
                            : "hover:bg-blue-50/40 dark:text-blue-400 dark:hover:bg-blue-500/5"
                    }`}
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

            {/* دکمه ثبت */}
            <button
                type="submit"
                disabled={isPending}
                className={`px-4 py-1.5 rounded-sm text-[1rem] font-medium text-blue-500 border border-blue-600/30 bg-blue-600/15 shadow-sm transition-all duration-200 ${
                    isPending
                        ? "grayscale cursor-not-allowed"
                        : "cursor-pointer hover:-translate-y-0.5"
                }`}
            >
                {isPending ? (
                    <span className="flex items-center justify-center gap-2">
                        <SpinnerMini />
                        در حال ثبت
                    </span>
                ) : (
                    "ثبت پیش‌فاکتور"
                )}
            </button>
        </form>
    );
}
