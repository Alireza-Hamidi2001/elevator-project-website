// app/dashboard/edit/EditProfileForm.jsx
"use client";

import { useState, useRef, useActionState, useEffect } from "react";
import GenderSelect from "@/app/components/GenderSelect";
import { FaCamera, FaTrash } from "react-icons/fa";
import { estedad } from "@/app/_fonts/fonts";
import {
    updateProfileAction,
    uploadAvatarAction,
    deleteAvatarAction,
} from "./actions";
import { toast } from "@/app/components/toast";
import SpinnerMini from "@/app/components/SpinnerMini";
import Image from "next/image";

export default function EditProfileForm({ initialData }) {
    const [state, formAction, pending] = useActionState(updateProfileAction, {
        ok: null,
        errors: {},
        message: "",
        ts: null,
    });

    const [preview, setPreview] = useState(initialData?.avatar_url || null);
    const [uploading, setUploading] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const fileInputRef = useRef(null);

    const [form, setForm] = useState({
        firstName: initialData?.first_name || "",
        lastName: initialData?.last_name || "",
        gender: initialData?.gender || "",
        nationalId: initialData?.national_id || "",
        phone: initialData?.phone || "", // فقط نمایشی
        email: initialData?.email || "",
        jobTitle: initialData?.job_title || "",
        address: initialData?.address || "",
        role: initialData?.role || "user", // فقط نمایشی
    });

    function update(field, value) {
        setForm((prev) => ({ ...prev, [field]: value }));
    }

    async function handleAvatarChange(e) {
        const file = e.target.files?.[0];
        if (!file) return;

        const objectUrl = URL.createObjectURL(file);
        setPreview(objectUrl);
        setUploading(true);

        const formData = new FormData();
        formData.append("avatar", file);

        const res = await uploadAvatarAction(formData);
        setUploading(false);

        if (res?.error) {
            toast.error(res.error);
            setPreview(initialData?.avatar_url || null);
        } else {
            toast.success("عکس پروفایل با موفقیت تغییر کرد.");
        }
    }

    async function handleDeleteAvatar() {
        if (!preview) return;

        setDeleting(true);
        const res = await deleteAvatarAction(preview);
        setDeleting(false);

        if (res?.error) {
            toast.error(res.error);
        } else {
            setPreview(null);
            toast.success("عکس پروفایل حذف شد.");
        }
    }

    useEffect(() => {
        if (state.message && state.ts) {
            if (state.ok) {
                toast.success(state.message);
            } else {
                toast.error(state.message);
            }
        }
    }, [state.ts, state.ok, state.message]);

    const errors = state.errors || {};
    const isBusy = uploading || deleting;

    const baseInput =
        "border rounded-md px-3 py-2 outline-none focus:ring-1 transition-all duration-300";
    const normalBorder =
        "border-night-700/10 dark:border-cream-50/10 focus:ring-blue-500/50";
    const errorBorder = "border-red-500 focus:ring-red-500/50";

    return (
        <form
            action={formAction}
            className="flex flex-col gap-6 max-w-2xl mx-auto"
        >
            {/* آواتار */}
            <div className="flex flex-col items-center my-4 gap-3">
                <div className="relative group">
                    <div
                        className={`${estedad.className} relative overflow-hidden w-24 h-24 rounded-full border border-night-700/10 dark:border-cream-50/10 bg-cream-50 dark:bg-night-800 flex items-center justify-center overflow-hidden cursor-pointer`}
                        onClick={() => !isBusy && fileInputRef.current?.click()}
                    >
                        {preview ? (
                            <Image
                                src={preview}
                                alt="آواتار"
                                className="w-full h-full object-cover rounded-full"
                                fill
                            />
                        ) : (
                            <span className="text-3xl font-bold text-night-700/30 dark:text-cream-50/30">
                                {form.firstName?.[0] || "؟"}
                            </span>
                        )}

                        {/* لایه رویی برای آپلود */}
                        <div
                            className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${
                                uploading
                                    ? "opacity-100"
                                    : "opacity-0 group-hover:opacity-100 rounded-full"
                            }`}
                        >
                            {uploading ? (
                                <span className="w-6 h-6 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                            ) : (
                                <FaCamera className="text-white w-6 h-6" />
                            )}
                        </div>
                    </div>

                    {/* دکمه حذف عکس */}
                    {preview && !uploading && (
                        <button
                            type="button"
                            onClick={handleDeleteAvatar}
                            disabled={isBusy}
                            className="absolute -bottom-1 -right-1 w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-md transition-all hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed z-10"
                            title="حذف عکس"
                        >
                            {deleting ? (
                                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                            ) : (
                                <FaTrash className="w-3.5 h-3.5" />
                            )}
                        </button>
                    )}
                </div>

                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleAvatarChange}
                    accept="image/*"
                    className="hidden"
                    disabled={isBusy}
                />
                <p className="text-xs text-night-700/60 dark:text-cream-50/60">
                    {preview
                        ? "برای تغییر عکس کلیک کنید"
                        : "برای آپلود عکس کلیک کنید"}
                </p>
            </div>

            {/* نام */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium">&bull; نام</label>
                    <input
                        name="firstName"
                        type="text"
                        value={form.firstName}
                        onChange={(e) => update("firstName", e.target.value)}
                        placeholder="نام خود را وارد کنید"
                        className={`text-[0.9rem] placeholder:text-[0.8rem] ${baseInput} ${
                            errors.firstName ? errorBorder : normalBorder
                        }`}
                    />
                    {errors.firstName && (
                        <span className="text-xs text-red-500">
                            {errors.firstName}
                        </span>
                    )}
                </div>
                <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium">
                        &bull; نام خانوادگی
                    </label>
                    <input
                        name="lastName"
                        type="text"
                        value={form.lastName}
                        onChange={(e) => update("lastName", e.target.value)}
                        placeholder="نام خانوادگی خود را وارد کنید"
                        className={`text-[0.9rem] placeholder:text-[0.8rem] ${baseInput} ${
                            errors.lastName ? errorBorder : normalBorder
                        }`}
                    />
                    {errors.lastName && (
                        <span className="text-xs text-red-500">
                            {errors.lastName}
                        </span>
                    )}
                </div>
            </div>

            {/* جنسیت */}
            <GenderSelect
                value={form.gender}
                onChange={(v) => update("gender", v)}
                error={errors.gender}
            />
            <input
                type="hidden"
                name="gender"
                value={form.gender}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* کد ملی */}
                <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium">&bull; کد ملی</label>
                    <input
                        name="nationalId"
                        type="text"
                        inputMode="numeric"
                        maxLength={10}
                        value={form.nationalId}
                        onChange={(e) =>
                            update(
                                "nationalId",
                                e.target.value.replace(/\D/g, ""),
                            )
                        }
                        placeholder="۱۰ رقم بدون خط تیره"
                        className={`text-[0.9rem] placeholder:text-[0.8rem] ${baseInput} ${
                            errors.nationalId ? errorBorder : normalBorder
                        }`}
                    />
                    {errors.nationalId && (
                        <span className="text-xs text-red-500">
                            {errors.nationalId}
                        </span>
                    )}
                </div>

                {/* تلفن (غیرفعال) */}
                <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium">
                        &bull; شماره تلفن{" "}
                        <span className="text-xs opacity-60">
                            (غیرقابل تغییر)
                        </span>
                    </label>
                    <input
                        type="tel"
                        value={form.phone}
                        disabled
                        dir="ltr"
                        className={`text-[0.9rem] placeholder:text-[0.8rem] text-right opacity-40 cursor-not-allowed ${baseInput} ${normalBorder}`}
                    />
                    <input
                        type="hidden"
                        name="phone"
                        value={form.phone}
                    />
                </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* شغل */}
                <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium">
                        &bull; شغل یا سمت{" "}
                        <span className="text-xs opacity-60">(اختیاری)</span>
                    </label>
                    <input
                        name="jobTitle"
                        type="text"
                        value={form.jobTitle}
                        onChange={(e) => update("jobTitle", e.target.value)}
                        // placeholder="مثلاً: تکنسین نصب"
                        className={`text-[0.9rem] placeholder:text-[0.8rem] ${baseInput} ${
                            errors.jobTitle ? errorBorder : normalBorder
                        }`}
                    />
                </div>

                {/* ایمیل */}
                <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium">
                        &bull; ایمیل{" "}
                        <span className="text-xs opacity-60">(اختیاری)</span>
                    </label>
                    <input
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={(e) => update("email", e.target.value)}
                        placeholder="example@mail.com"
                        dir="ltr"
                        className={`text-[0.9rem] placeholder:text-[0.8rem] text-right ${baseInput} ${
                            errors.email ? errorBorder : normalBorder
                        }`}
                    />
                </div>
            </div>

            {/* آدرس */}
            <div className="flex flex-col gap-2">
                <label className="text-sm font-medium">
                    &bull; آدرس{" "}
                    <span className="text-xs opacity-60">(اختیاری)</span>
                </label>
                <textarea
                    name="address"
                    value={form.address}
                    onChange={(e) => update("address", e.target.value)}
                    placeholder="آدرس خود را وارد کنید"
                    rows={3}
                    className={`text-[0.9rem] resize-none placeholder:text-[0.8rem] ${baseInput} ${
                        errors.address ? errorBorder : normalBorder
                    }`}
                />
            </div>

            <button
                type="submit"
                disabled={pending || isBusy}
                className={`px-4 py-1.5 rounded-sm text-xs sm:text-sm font-medium text-blue-500 border border-blue-600/30 bg-blue-600/15 shadow-sm hover:-translate-y-0.5 ${
                    pending && "grayscale-100 hover:translate-y-0"
                } transition-all duration-200`}
            >
                {pending ? (
                    <p className="hover:cursor-not-allowed flex items-center justify-center gap-2 text-[1rem]">
                        <SpinnerMini />
                        درحال ذخیره
                    </p>
                ) : (
                    <p className="flex items-center gap-1 justify-center hover:cursor-pointer text-[1rem]">
                        ذخیره تغییرات
                    </p>
                )}
            </button>
        </form>
    );
}
