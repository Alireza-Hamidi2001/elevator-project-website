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
import {
    FaPlus,
    FaTrashAlt,
    FaInfoCircle,
    FaLink,
    FaUnlink,
    FaLock,
} from "react-icons/fa";
import { createProformaAction } from "./actions";

const labelClass =
    "flex items-center gap-1 text-xs font-medium text-night-700/80 dark:text-cream-50/80";

const baseInput =
    "w-full h-11 rounded-sm border bg-white dark:bg-night-800/60 px-3 text-base sm:text-sm " +
    "text-night-900 dark:text-cream-50 outline-none transition-all duration-200 " +
    "placeholder:text-night-700/40 dark:placeholder:text-cream-50/40 focus:ring-4";

const inputOk =
    "border-night-700/15 dark:border-cream-50/15 hover:border-night-700/30 dark:hover:border-cream-50/30 " +
    "focus:border-blue-500 focus:ring-blue-500/15";

const inputBad = "border-red-500/70 focus:border-red-500 focus:ring-red-500/15";

const inputDisabled =
    "border-night-700/10 dark:border-cream-50/10 bg-night-700/5 dark:bg-cream-50/5 " +
    "cursor-not-allowed opacity-60";

const inputCls = (error, extra = "") =>
    `${baseInput} ${error ? inputBad : inputOk} ${extra}`;

const inputClsDisabled = (extra = "") =>
    `${baseInput} ${inputDisabled} ${extra}`;

const ITEM_TYPES = [
    { value: "service", label: "خدمات" },
    { value: "part", label: "قطعه" },
    { value: "periodic_service", label: "سرویس دوره‌ای" },
];

const REQUIRED_MSG = "این فیلد الزامی است";

const emptyItem = () => ({
    item_type: "",
    title: "",
    quantity: "1",
    unit: "",
    unit_price: "",
    discount: "",
});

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
            className="flex items-center gap-1 text-[11px] font-medium text-red-600 dark:text-red-400"
        >
            <span
                aria-hidden="true"
                className="inline-block h-1 w-1 rounded-full bg-current"
            />
            {error}
        </p>
    );
}

function Field({
    errorKey,
    htmlFor,
    label,
    required,
    optional,
    hint,
    error,
    className = "",
    asSpan = false,
    children,
}) {
    const LabelTag = asSpan ? "span" : "label";
    return (
        <div
            data-error-key={errorKey}
            className={`flex min-w-0 flex-col gap-1 ${className}`}
        >
            <LabelTag
                {...(!asSpan ? { htmlFor } : {})}
                className={labelClass}
            >
                {label}
                {required && <RequiredStar />}
                {optional && (
                    <span className="text-[10px] font-normal text-night-700/50 dark:text-cream-50/50">
                        (اختیاری)
                    </span>
                )}
                {hint && (
                    <span className="mr-0.5 text-[11px] font-normal text-amber-700 dark:text-amber-300">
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

function ItemRow({
    index,
    item,
    onChange,
    onRemove,
    canRemove,
    errors,
    clearError,
    canPrice,
}) {
    const typeErr = errors[`item_${index}_type`];
    const quantityErr = errors[`item_${index}_quantity`];
    const unitErr = errors[`item_${index}_unit`];
    const priceErr = errors[`item_${index}_unit_price`];
    const discountErr = errors[`item_${index}_discount`];

    const unitPrice = Number(item.unit_price || 0);
    const quantity = Number(item.quantity || 0);
    const discount = Number(item.discount || 0);
    const finalPrice = Math.max(0, (unitPrice - discount) * quantity);
    const discountTooHigh = discount > unitPrice && discount > 0;

    const trashCls = `flex h-9 w-9 items-center justify-center rounded-lg outline-none transition-colors focus-visible:ring-4 focus-visible:ring-rose-500/20 ${
        canRemove
            ? "cursor-pointer text-rose-600 hover:bg-rose-500/10 dark:text-rose-300"
            : "cursor-not-allowed text-night-700/25 dark:text-cream-50/25"
    }`;

    return (
        <div className="grid grid-cols-2 items-start gap-x-2 gap-y-2 rounded-sm border border-night-700/10 bg-cream-50/60 p-2.5 dark:border-cream-50/10 dark:bg-night-800/40 sm:grid-cols-12 sm:p-3">
            {/* هدر موبایل */}
            <div className="col-span-2 flex items-center justify-between sm:hidden">
                <span className="rounded-md bg-blue-600/10 px-2 py-0.5 text-xs font-semibold text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                    سطر {(index + 1).toLocaleString("fa-IR")}
                </span>
                <button
                    type="button"
                    onClick={() => onRemove(index)}
                    disabled={!canRemove}
                    aria-label={`حذف سطر ${(index + 1).toLocaleString(
                        "fa-IR",
                    )}`}
                    className={trashCls}
                >
                    <FaTrashAlt className="h-3.5 w-3.5" />
                </button>
            </div>

            {/* نوع */}
            <Field
                errorKey={`item_${index}_type`}
                asSpan
                label="نوع"
                required
                error={typeErr}
                className="col-span-full sm:col-span-3"
            >
                <CustomSelect
                    name={`item_type_${index}`}
                    value={item.item_type}
                    onChange={(v) => {
                        onChange(index, "item_type", v);
                        clearError(`item_${index}_type`);
                    }}
                    options={ITEM_TYPES}
                    placeholder="نوع"
                    error={typeErr}
                />
            </Field>

            {/* تعداد */}
            <Field
                errorKey={`item_${index}_quantity`}
                htmlFor={`item_quantity_${index}`}
                label="تعداد"
                required
                error={quantityErr}
                className="sm:col-span-2"
            >
                <input
                    id={`item_quantity_${index}`}
                    type="number"
                    name={`item_quantity_${index}`}
                    min={1}
                    value={item.quantity}
                    onChange={(e) =>
                        onChange(index, "quantity", e.target.value)
                    }
                    className={inputCls(quantityErr, "text-center")}
                />
            </Field>

            {/* واحد */}
            <Field
                errorKey={`item_${index}_unit`}
                htmlFor={`item_unit_${index}`}
                label="واحد"
                optional
                error={unitErr}
                className="sm:col-span-2"
            >
                <input
                    id={`item_unit_${index}`}
                    type="text"
                    name={`item_unit_${index}`}
                    value={item.unit}
                    onChange={(e) => onChange(index, "unit", e.target.value)}
                    className={`${inputCls(
                        unitErr,
                        "text-center",
                    )} text-[0.6rem]`}
                />
            </Field>

            {/* قیمت واحد + تخفیف — همیشه نمایش، ولی برای غیر canPrice غیرفعال */}
            <Field
                errorKey={`item_${index}_unit_price`}
                htmlFor={`item_unit_price_${index}`}
                label="قیمت واحد"
                required={canPrice}
                hint="(ریال)"
                error={canPrice ? priceErr : null}
                className="sm:col-span-2"
            >
                {canPrice ? (
                    <MoneyInput
                        id={`item_unit_price_${index}`}
                        name={`item_unit_price_${index}`}
                        value={item.unit_price}
                        onChange={(v) => {
                            onChange(index, "unit_price", v);
                            clearError(`item_${index}_unit_price`);
                        }}
                        className={inputCls(priceErr)}
                    />
                ) : (
                    <div className="relative">
                        <MoneyInput
                            id={`item_unit_price_${index}`}
                            name={`item_unit_price_${index}`}
                            value=""
                            onChange={() => {}}
                            className={inputClsDisabled()}
                            disabled
                            readOnly
                        />
                        <FaLock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3 w-3 text-night-700/40 dark:text-cream-50/40" />
                    </div>
                )}
            </Field>

            <Field
                errorKey={`item_${index}_discount`}
                htmlFor={`item_discount_${index}`}
                label="تخفیف (واحد)"
                hint="(ریال)"
                error={
                    canPrice
                        ? discountTooHigh
                            ? "تخفیف > قیمت واحد"
                            : discountErr
                        : null
                }
                className="sm:col-span-2"
            >
                {canPrice ? (
                    <MoneyInput
                        id={`item_discount_${index}`}
                        name={`item_discount_${index}`}
                        value={item.discount}
                        onChange={(v) => {
                            onChange(index, "discount", v);
                            clearError(`item_${index}_discount`);
                        }}
                        className={inputCls(discountTooHigh || discountErr)}
                    />
                ) : (
                    <div className="relative">
                        <MoneyInput
                            id={`item_discount_${index}`}
                            name={`item_discount_${index}`}
                            value=""
                            onChange={() => {}}
                            className={inputClsDisabled()}
                            disabled
                            readOnly
                        />
                        <FaLock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3 w-3 text-night-700/40 dark:text-cream-50/40" />
                    </div>
                )}
            </Field>

            {/* حذف دسکتاپ */}
            <div className="hidden sm:flex sm:items-end sm:justify-end sm:pt-[22px] sm:col-span-1">
                <button
                    type="button"
                    onClick={() => onRemove(index)}
                    disabled={!canRemove}
                    aria-label={`حذف سطر ${(index + 1).toLocaleString(
                        "fa-IR",
                    )}`}
                    className={`${trashCls} !h-11 !w-11`}
                >
                    <FaTrashAlt className="h-4 w-4" />
                </button>
            </div>

            {/* عنوان */}
            <Field
                errorKey={`item_${index}_title`}
                htmlFor={`item_title_${index}`}
                label="عنوان"
                optional
                className="col-span-2 sm:col-span-12"
            >
                <input
                    id={`item_title_${index}`}
                    type="text"
                    name={`item_title_${index}`}
                    value={item.title}
                    onChange={(e) => onChange(index, "title", e.target.value)}
                    className={inputCls(false)}
                />
            </Field>
        </div>
    );
}

function ModeRadio({ value, current, onChange, label, icon, disabled }) {
    const active = current === value;
    return (
        <button
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onChange(value)}
            className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-sm border px-3 py-2.5 text-sm font-medium transition-all outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 ${
                active
                    ? "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300"
                    : "border-night-700/15 bg-white text-night-700/70 hover:border-night-700/30 dark:border-cream-50/15 dark:bg-night-800/60 dark:text-cream-50/70"
            } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
        >
            {icon}
            {label}
        </button>
    );
}

export default function ProformaForm({
    contracts = [],
    preselectedContractId = null,
    canPrice = false,
}) {
    const router = useRouter();
    const [state, formAction] = useActionState(createProformaAction, {
        ok: null,
        message: "",
        ts: null,
        errors: null,
    });

    const [isPending, startTransition] = useTransition();
    const formRef = useRef(null);

    const [isFree, setIsFree] = useState(false);

    const [contractId, setContractId] = useState(() => {
        if (
            preselectedContractId &&
            contracts.some(
                (c) =>
                    c.id === preselectedContractId &&
                    c.status !== "expired" &&
                    c.user_is_active !== false,
            )
        ) {
            return preselectedContractId;
        }
        return "";
    });

    const [freeCustomerName, setFreeCustomerName] = useState("");
    const [freeCustomerPhone, setFreeCustomerPhone] = useState("");
    const [freeCustomerAddress, setFreeCustomerAddress] = useState("");

    const [title, setTitle] = useState("");
    const [items, setItems] = useState([emptyItem()]);
    const [errors, setErrors] = useState({});
    const [vat, setVat] = useState(false);
    const [rounding, setRounding] = useState("");

    const itemsSum = items.reduce(
        (s, it) =>
            s +
            Math.max(
                0,
                (Number(it.unit_price || 0) - Number(it.discount || 0)) *
                    Number(it.quantity || 0),
            ),
        0,
    );
    const roundingAmount = Math.max(0, Number(rounding || 0));
    const afterRounding = Math.max(0, itemsSum - roundingAmount);
    const vatAmount = vat ? Math.round(afterRounding * 0.1) : 0;
    const totalAmount = afterRounding + vatAmount;

    function updateItem(index, field, value) {
        setItems((prev) =>
            prev.map((it, i) => (i === index ? { ...it, [field]: value } : it)),
        );
    }

    function addItem() {
        setItems((prev) => [...prev, emptyItem()]);
    }

    function removeItem(index) {
        setItems((prev) => prev.filter((_, i) => i !== index));
        setErrors((prev) => {
            const next = {};
            for (const [k, v] of Object.entries(prev)) {
                const m = k.match(/^item_(\d+)_(.+)$/);
                if (!m) {
                    next[k] = v;
                    continue;
                }
                const n = Number(m[1]);
                if (n === index) continue;
                next[n > index ? `item_${n - 1}_${m[2]}` : k] = v;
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

    function switchMode(nextFree) {
        if (isPending) return;
        if (nextFree === isFree) return;

        setIsFree(nextFree);

        setErrors((prev) => {
            const next = { ...prev };
            if (nextFree) {
                delete next.contract_id;
            } else {
                delete next.free_customer_name;
                delete next.free_customer_phone;
                delete next.free_customer_address;
            }
            return next;
        });
    }

    function validate() {
        const errs = {};

        if (isFree) {
            if (!freeCustomerName.trim()) {
                errs.free_customer_name = REQUIRED_MSG;
            }
            if (!freeCustomerPhone.trim()) {
                errs.free_customer_phone = REQUIRED_MSG;
            } else if (!/^[0-9+\-\s()]{7,20}$/.test(freeCustomerPhone.trim())) {
                errs.free_customer_phone = "شماره تماس معتبر نیست";
            }
        } else {
            if (!contractId) errs.contract_id = REQUIRED_MSG;
        }

        if (!title || title.trim() === "") errs.title = REQUIRED_MSG;

        items.forEach((it, i) => {
            if (!it.item_type) errs[`item_${i}_type`] = REQUIRED_MSG;
            if (!it.quantity || Number(it.quantity) <= 0)
                errs[`item_${i}_quantity`] = REQUIRED_MSG;

            if (canPrice) {
                if (!it.unit_price || Number(it.unit_price) <= 0)
                    errs[`item_${i}_unit_price`] = REQUIRED_MSG;

                const up = Number(it.unit_price || 0);
                const disc = Number(it.discount || 0);
                if (disc > up) {
                    errs[`item_${i}_discount`] = "تخفیف بیشتر از قیمت واحد است";
                }
            }
        });

        return errs;
    }

    function handleSubmit(e) {
        e.preventDefault();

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
        formData.set("is_free", isFree ? "true" : "false");

        startTransition(() => {
            formAction(formData);
        });
    }

    useEffect(() => {
        if (state.message && state.ts) {
            if (state.ok) {
                toast.success(state.message);
                setContractId("");
                setIsFree(false);
                setFreeCustomerName("");
                setFreeCustomerPhone("");
                setFreeCustomerAddress("");
                setTitle("");
                setItems([emptyItem()]);
                setErrors({});
                setVat(false);
                setRounding("");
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
            className="mx-auto my-3 flex max-w-3xl flex-col gap-3 px-3 text-night-700 dark:text-cream-50 sm:my-6 sm:gap-4 sm:px-0"
        >
            <div
                inert={isPending}
                aria-busy={isPending}
                className={`flex flex-col gap-3 transition-all duration-300 sm:gap-8 ${
                    isPending
                        ? "pointer-events-none select-none opacity-50 grayscale"
                        : "opacity-100"
                }`}
            >
                {/* اطلاعات پایه */}
                <section className="flex flex-col gap-3 rounded-lg border border-night-700/10 bg-white p-3.5 dark:border-cream-50/10 dark:bg-night-900 sm:p-5">
                    <div className="flex items-center gap-2">
                        <p className="flex items-center justify-center border border-amber-800/30 dark:border-white/30 w-7 h-7 bg-cream-100 dark:bg-night-700 rounded-full text-xs">
                            1
                        </p>
                        <h2 className="text-lg text-night-900 dark:text-cream-50">
                            اطلاعات پیش‌فاکتور
                        </h2>
                    </div>

                    {/* انتخاب نوع */}
                    <div
                        role="radiogroup"
                        aria-label="نوع پیش‌فاکتور"
                        className="flex gap-2"
                    >
                        <ModeRadio
                            value={false}
                            current={isFree}
                            onChange={switchMode}
                            label="قراردادی"
                            icon={<FaLink className="h-3 w-3" />}
                            disabled={isPending}
                        />
                        <ModeRadio
                            value={true}
                            current={isFree}
                            onChange={switchMode}
                            label="آزاد (بدون قرارداد)"
                            icon={<FaUnlink className="h-3 w-3" />}
                            disabled={isPending}
                        />
                    </div>

                    {/* حالت قراردادی */}
                    {!isFree && (
                        <Field
                            errorKey="contract_id"
                            asSpan
                            label="قرارداد"
                            required
                            error={errors.contract_id}
                        >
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
                            {contracts.length === 0 ? (
                                <p className="flex items-start gap-1.5 text-[11px] text-rose-500 dark:text-rose-400">
                                    <FaInfoCircle className="mt-0.5 h-3 w-3 shrink-0" />
                                    هیچ قرارداد فعالی وجود ندارد. می‌توانید
                                    پیش‌فاکتور آزاد ثبت کنید.
                                </p>
                            ) : (
                                <p className="flex items-start gap-1.5 text-[11px] text-blue-700/80 dark:text-blue-300/80">
                                    <FaInfoCircle className="mt-0.5 h-3 w-3 shrink-0" />
                                    {canPrice
                                        ? "فقط قراردادهای فعال قابل انتخاب هستند."
                                        : "لیست آیتم‌ها را وارد کنید. قیمت‌گذاری توسط امور مالی انجام می‌شود."}
                                </p>
                            )}
                        </Field>
                    )}

                    {/* حالت آزاد */}
                    {isFree && (
                        <div className="flex flex-col gap-3">
                            <Field
                                errorKey="free_customer_name"
                                htmlFor="free_customer_name"
                                label="نام و نام خانوادگی مشتری"
                                required
                                error={errors.free_customer_name}
                            >
                                <input
                                    id="free_customer_name"
                                    name="free_customer_name"
                                    type="text"
                                    value={freeCustomerName}
                                    onChange={(e) => {
                                        if (isPending) return;
                                        setFreeCustomerName(e.target.value);
                                        clearError("free_customer_name");
                                    }}
                                    aria-invalid={!!errors.free_customer_name}
                                    className={inputCls(
                                        errors.free_customer_name,
                                    )}
                                />
                            </Field>

                            <Field
                                errorKey="free_customer_phone"
                                htmlFor="free_customer_phone"
                                label="شماره تماس"
                                required
                                error={errors.free_customer_phone}
                            >
                                <input
                                    id="free_customer_phone"
                                    name="free_customer_phone"
                                    type="tel"
                                    inputMode="tel"
                                    dir="ltr"
                                    value={freeCustomerPhone}
                                    onChange={(e) => {
                                        if (isPending) return;
                                        setFreeCustomerPhone(e.target.value);
                                        clearError("free_customer_phone");
                                    }}
                                    aria-invalid={!!errors.free_customer_phone}
                                    className={inputCls(
                                        errors.free_customer_phone,
                                        "text-left",
                                    )}
                                />
                            </Field>

                            <Field
                                errorKey="free_customer_address"
                                htmlFor="free_customer_address"
                                label="نشانی"
                                optional
                                error={errors.free_customer_address}
                            >
                                <textarea
                                    id="free_customer_address"
                                    name="free_customer_address"
                                    rows={2}
                                    value={freeCustomerAddress}
                                    onChange={(e) => {
                                        if (isPending) return;
                                        setFreeCustomerAddress(e.target.value);
                                        clearError("free_customer_address");
                                    }}
                                    className={inputCls(
                                        errors.free_customer_address,
                                        "!h-auto min-h-11 py-2 resize-y",
                                    )}
                                />
                            </Field>
                        </div>
                    )}

                    <Field
                        errorKey="title"
                        htmlFor="title"
                        label="عنوان پیش‌فاکتور"
                        required
                        error={errors.title}
                    >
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
                            aria-invalid={!!errors.title}
                            aria-describedby={
                                errors.title ? "title-error" : undefined
                            }
                            className={inputCls(errors.title)}
                        />
                    </Field>
                </section>

                {/* آیتم‌ها */}
                <section className="flex flex-col gap-2.5 rounded-lg border border-night-700/10 bg-white p-3.5 dark:border-cream-50/10 dark:bg-night-900 sm:p-5">
                    <div className="flex items-center gap-2">
                        <p className="flex items-center justify-center border border-amber-800/30 dark:border-white/30 w-7 h-7 bg-cream-100 dark:bg-night-700 rounded-full text-xs">
                            2
                        </p>
                        <div className="flex w-full items-center justify-between">
                            <h2 className="text-lg text-night-900 dark:text-cream-50">
                                آیتم‌ها
                            </h2>
                            <span className="rounded-full bg-night-700/5 px-2 py-0.5 text-[11px] text-night-700/70 dark:bg-cream-50/10 dark:text-cream-50/70">
                                {items.length.toLocaleString("fa-IR")} سطر
                            </span>
                        </div>
                    </div>

                    {!canPrice && (
                        <p className="flex items-start gap-1.5 rounded-sm bg-amber-500/10 px-3 py-2 text-[11px] text-amber-800 dark:text-amber-300">
                            <FaLock className="mt-0.5 h-3 w-3 shrink-0" />
                            فیلدهای قیمت و تخفیف توسط امور مالی تکمیل می‌شوند.
                        </p>
                    )}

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
                                canPrice={canPrice}
                            />
                        ))}
                    </div>

                    {errors.items && (
                        <p
                            role="alert"
                            className="text-[11px] font-medium text-red-600 dark:text-red-400"
                        >
                            {errors.items}
                        </p>
                    )}

                    <button
                        type="button"
                        onClick={addItem}
                        className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-dashed border-blue-500/50 bg-blue-50/60 text-sm text-blue-600 outline-none transition-all duration-200 hover:bg-blue-100/60 focus-visible:ring-4 focus-visible:ring-blue-500/20 dark:text-blue-400 dark:bg-blue-500/10 dark:hover:bg-blue-500/15"
                    >
                        <FaPlus className="h-3 w-3" />
                        افزودن سطر
                    </button>

                    <input
                        type="hidden"
                        name="items_count"
                        value={items.length}
                    />
                    <input
                        type="hidden"
                        name="is_free"
                        value={isFree ? "true" : "false"}
                    />
                </section>

                {/* ارزش افزوده — همیشه نمایش، برای غیر canPrice غیرفعال */}
                <section className="flex flex-col gap-2.5 rounded-lg border border-night-700/10 bg-white p-3.5 dark:border-cream-50/10 dark:bg-night-900 sm:p-5">
                    <div className="flex items-center gap-2">
                        <p className="flex items-center justify-center border border-amber-800/30 dark:border-white/30 w-7 h-7 bg-cream-100 dark:bg-night-700 rounded-full text-xs">
                            3
                        </p>
                        <h2 className="text-lg text-night-900 dark:text-cream-50">
                            ارزش افزوده
                        </h2>
                    </div>

                    <label
                        className={`flex items-center gap-3 rounded-sm border border-night-700/10 p-3 transition-colors dark:border-cream-50/10 ${
                            canPrice
                                ? "cursor-pointer hover:bg-night-700/5 dark:hover:bg-cream-50/5"
                                : "cursor-not-allowed opacity-60"
                        }`}
                    >
                        <input
                            type="checkbox"
                            name="vat"
                            checked={vat}
                            disabled={!canPrice}
                            onChange={(e) => setVat(e.target.checked)}
                            className="h-4 w-4 accent-blue-600 disabled:cursor-not-allowed"
                        />
                        <div className="flex-1">
                            <p className="text-sm font-medium text-night-900 dark:text-cream-50">
                                مشمول ارزش افزوده (۱۰٪)
                            </p>
                        </div>
                        {canPrice && vat && (
                            <span className="text-sm font-bold text-amber-800 dark:text-amber-300">
                                + {vatAmount.toLocaleString("fa-IR")} ریال
                            </span>
                        )}
                        {!canPrice && (
                            <FaLock className="h-3 w-3 text-night-700/40 dark:text-cream-50/40" />
                        )}
                    </label>
                </section>
            </div>

            {/* نوار پایین */}
            <div className="sticky bottom-0 z-40 -mx-3 border-t border-night-700/10 bg-white/85 px-3 py-2.5 backdrop-blur-md dark:border-cream-50/10 dark:bg-night-900/85 sm:mx-0 sm:rounded-lg sm:border sm:px-5">
                {canPrice && (
                    <div className="mb-2 flex flex-col gap-1.5 border-b border-night-700/10 pb-2 dark:border-cream-50/10">
                        <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="text-night-700/60 dark:text-cream-50/60">
                                جمع آیتم‌ها
                            </span>
                            <span className="font-medium">
                                {itemsSum.toLocaleString("fa-IR")} ریال
                            </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                            <label
                                htmlFor="rounding_adjustment"
                                className="text-xs text-night-700/60 dark:text-cream-50/60"
                            >
                                کسر می‌گردد (ریال)
                            </label>
                            <div className="w-32">
                                <MoneyInput
                                    id="rounding_adjustment"
                                    name="rounding_adjustment"
                                    value={rounding}
                                    onChange={(v) => setRounding(v)}
                                    className={inputCls(
                                        false,
                                        "!h-8 !text-xs text-center",
                                    )}
                                />
                            </div>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="text-night-700/60 dark:text-cream-50/60">
                                پس از کسر
                            </span>
                            <span className="font-medium">
                                {afterRounding.toLocaleString("fa-IR")} ریال
                            </span>
                        </div>
                        {vat && (
                            <div className="flex items-center justify-between gap-2 text-xs">
                                <span className="text-night-700/60 dark:text-cream-50/60">
                                    ارزش افزوده (۱۰٪)
                                </span>
                                <span className="font-medium">
                                    {vatAmount.toLocaleString("fa-IR")} ریال
                                </span>
                            </div>
                        )}
                    </div>
                )}

                <div className="flex items-center justify-between gap-3">
                    {canPrice ? (
                        <div className="flex min-w-0 flex-col">
                            <span className="text-[11px] text-night-700/60 dark:text-cream-50/60">
                                مبلغ نهایی
                            </span>
                            <output
                                aria-live="polite"
                                className="truncate text-sm font-bold text-amber-800 dark:text-amber-300 sm:text-base"
                            >
                                {totalAmount.toLocaleString("fa-IR")} ریال
                            </output>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2 text-[11px] text-amber-700 dark:text-amber-300">
                            <FaLock className="h-3 w-3" />
                            قیمت‌گذاری توسط امور مالی انجام می‌شود
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isPending}
                        className={`flex h-10 min-w-[140px] items-center justify-center gap-2 rounded-sm bg-blue-600 px-5 text-sm text-white shadow-md shadow-blue-600/20 outline-none transition-all duration-200 focus-visible:ring-4 focus-visible:ring-blue-500/30 ${
                            isPending
                                ? "cursor-not-allowed opacity-60"
                                : "cursor-pointer hover:-translate-y-0.5 hover:bg-blue-500 active:translate-y-0"
                        }`}
                    >
                        {isPending ? (
                            <>
                                <SpinnerMini />
                                در حال ثبت
                            </>
                        ) : (
                            "ثبت پیش‌فاکتور"
                        )}
                    </button>
                </div>
            </div>
        </form>
    );
}
