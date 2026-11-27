// components/InvoiceForm.jsx
"use client";
import { useState } from "react";

const commonDescriptions = [
    "طرح یک نقره‌ای",
    "طرح دو طلایی",
    "طرح سه ویژه",
    "قطعه: موتور درب",
    "قطعه: تابلو فرمان",
    "سرویس دوره‌ای",
];

export default function InvoiceForm() {
    const [rows, setRows] = useState([
        { description: "", price: 0, discount: 0 },
    ]);

    const updateRow = (i, field, value) => {
        setRows(
            rows.map((r, idx) => (idx === i ? { ...r, [field]: value } : r)),
        );
    };

    const addRow = () =>
        setRows([...rows, { description: "", price: 0, discount: 0 }]);

    const removeRow = (i) => setRows(rows.filter((_, idx) => idx !== i));

    const totalDiscount = rows.reduce(
        (sum, r) => sum + (Number(r.discount) || 0),
        0,
    );
    const grandTotal = rows.reduce(
        (sum, r) => sum + (Number(r.price) || 0) - (Number(r.discount) || 0),
        0,
    );

    return (
        <div>
            <h2>ثبت فاکتور</h2>

            {rows.map((row, i) => (
                <div
                    key={i}
                    style={{
                        display: "flex",
                        gap: 8,
                        marginBottom: 8,
                        alignItems: "center",
                    }}
                >
                    <input
                        list="desc-options"
                        placeholder="شرح (مثلا: طرح یک نقره‌ای / قطعه فلان)"
                        value={row.description}
                        onChange={(e) =>
                            updateRow(i, "description", e.target.value)
                        }
                        style={{ flex: 2 }}
                    />
                    <input
                        type="number"
                        placeholder="قیمت (ریال)"
                        value={row.price}
                        onChange={(e) => updateRow(i, "price", e.target.value)}
                        style={{ flex: 1 }}
                    />
                    <input
                        type="number"
                        placeholder="تخفیف (ریال)"
                        value={row.discount}
                        onChange={(e) =>
                            updateRow(i, "discount", e.target.value)
                        }
                        style={{ flex: 1 }}
                    />
                    <span style={{ minWidth: 100 }}>
                        نهایی (ریال):
                        {(
                            (Number(row.price) || 0) -
                            (Number(row.discount) || 0)
                        ).toLocaleString("fa-IR")}
                    </span>
                    <button onClick={() => removeRow(i)}>حذف</button>
                </div>
            ))}

            <datalist id="desc-options">
                {commonDescriptions.map((d) => (
                    <option
                        key={d}
                        value={d}
                    />
                ))}
            </datalist>

            <button onClick={addRow}>افزودن ردیف</button>

            <div style={{ marginTop: 16, fontWeight: "bold" }}>
                <p>جمع تخفیف: {totalDiscount.toLocaleString("fa-IR")}</p>
                <p>مبلغ قابل پرداخت: {grandTotal.toLocaleString("fa-IR")}</p>
            </div>
        </div>
    );
}
