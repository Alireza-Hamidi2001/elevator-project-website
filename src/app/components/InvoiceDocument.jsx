// components/InvoiceDocument.jsx
export default function InvoiceDocument({ invoice }) {
    return (
        <div
            className="invoice-page"
            dir="rtl"
        >
            {/* بالای سربرگ: نام کاربر صادرکننده */}
            <div className="issued-by">صادرکننده: {invoice.issuedBy}</div>

            {/* سربرگ شرکت */}
            <header className="company-header">
                <h1 className="company-name">شرکت تعمیرات آسانسور شما</h1>
                <div className="invoice-meta">
                    <span>شماره فاکتور: {invoice.invoiceNumber}</span>
                    <span>تاریخ: {invoice.date}</span>
                    <span>ساعت: {invoice.time}</span>
                </div>
            </header>

            {/* اطلاعات مشتری */}
            <section className="customer-box">
                <p>
                    <strong>مشتری:</strong> {invoice.customerName}
                </p>
                {invoice.customerPhone && (
                    <p>
                        <strong>تلفن:</strong> {invoice.customerPhone}
                    </p>
                )}
                {invoice.customerAddress && (
                    <p>
                        <strong>آدرس:</strong> {invoice.customerAddress}
                    </p>
                )}
            </section>

            {/* جدول اقلام */}
            <table className="invoice-table">
                <thead>
                    <tr>
                        <th>شرح</th>
                        <th>قیمت</th>
                        <th>تخفیف</th>
                        <th>قیمت نهایی</th>
                    </tr>
                </thead>
                <tbody>
                    {invoice.items.map((item, i) => (
                        <tr key={i}>
                            <td>{item.description}</td>
                            <td>{item.price.toLocaleString("fa-IR")}</td>
                            <td>{item.discount.toLocaleString("fa-IR")}</td>
                            <td>{item.finalPrice.toLocaleString("fa-IR")}</td>
                        </tr>
                    ))}
                </tbody>
                <tfoot>
                    <tr>
                        <td colSpan={2}>جمع کل</td>
                        <td>{invoice.totalDiscount.toLocaleString("fa-IR")}</td>
                        <td>{invoice.grandTotal.toLocaleString("fa-IR")}</td>
                    </tr>
                </tfoot>
            </table>

            {/* بخش امضاها */}
            <section className="signatures">
                <div className="signature-box">
                    <p>امضای مشتری</p>
                    <div className="signature-space" />
                </div>
                <div className="signature-box">
                    <p>امضا و مهر مدیر</p>
                    <div className="signature-space" />
                </div>
            </section>

            {/* فوتر: شعار و آدرس */}
            <footer className="company-footer">
                <p className="slogan">«شعار شرکت شما اینجا»</p>
                <p className="address">
                    آدرس شرکت: تهران، خیابان ...، تلفن: ۰۲۱-...
                </p>
            </footer>
        </div>
    );
}
