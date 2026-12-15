// components/nav-config.jsx
import { BiMessage, BiSolidMessage } from "react-icons/bi";
import { BsSearch } from "react-icons/bs";
import {
    FaClipboardCheck,
    FaFileInvoice,
    FaRegStar,
    FaStar,
    FaUserPlus,
} from "react-icons/fa";
import { FiUserPlus } from "react-icons/fi";
import { GoDotFill, GoHome, GoHomeFill } from "react-icons/go";
import { HiOutlineUsers, HiUsers } from "react-icons/hi2";
import {
    IoDocument,
    IoDocumentOutline,
    IoDocuments,
    IoDocumentsOutline,
    IoDocumentText,
    IoDocumentTextOutline,
    IoReceipt,
    IoReceiptOutline,
} from "react-icons/io5";
import { LuClipboardCheck } from "react-icons/lu";
import {
    PiNewspaperClippingFill,
    PiNewspaperClippingLight,
} from "react-icons/pi";
import { RiHeadphoneFill, RiHeadphoneLine } from "react-icons/ri";
import {
    TbEdit,
    TbEditFilled,
    TbReportAnalytics,
    TbReportAnalyticsFilled,
} from "react-icons/tb";

const ALL_ROLES = [
    "admin",
    "user",
    "CommercialSpecialist",
    "MaintenanceSpecialist",
];

export const navItems = [
    // ==================== داشبورد (همه نقش‌ها - محتوا پویا) ====================
    {
        name: "داشبورد",
        href: "/dashboard",
        icon: GoHome,
        iconActive: GoHomeFill,
        roles: ALL_ROLES,
        exact: true,
    },

    // ==================== کاربران (فقط ادمین) ====================
    {
        name: "کاربران",
        href: "/dashboard/users",
        icon: HiOutlineUsers,
        iconActive: HiUsers,
        roles: ["admin", "CommercialSpecialist"],
    },

    // ==================== ثبت‌نام (ادمین + CommercialSpecialist) ====================
    {
        name: "ثبت نام جدید",
        href: "/dashboard/register",
        icon: FiUserPlus,
        iconActive: FaUserPlus,
        roles: ["admin", "CommercialSpecialist"],
    },

    // ==================== قراردادها (ادمین + CommercialSpecialist) ====================
    {
        name: "قرارداد",
        icon: GoDotFill,
        iconActive: GoDotFill,
        roles: ["admin", "CommercialSpecialist"],
        children: [
            {
                name: "لیست قراردادها",
                href: "/dashboard/contracts",
                icon: IoDocumentsOutline,
                iconActive: IoDocuments,
            },
            {
                name: "ایجاد قرارداد",
                href: "/dashboard/contracts/new",
                icon: IoDocumentTextOutline,
                iconActive: IoDocumentText,
            },
        ],
    },

    // ==================== پیش‌فاکتورها (ادمین + CommercialSpecialist) ====================
    {
        name: "پیش‌فاکتور",
        icon: GoDotFill,
        iconActive: GoDotFill,
        roles: ["admin", "CommercialSpecialist"],
        children: [
            {
                name: "لیست پیش‌فاکتورها",
                href: "/dashboard/proforma",
                icon: IoDocumentsOutline,
                iconActive: IoDocuments,
            },
            {
                name: "ایجاد پیش‌فاکتور",
                href: "/dashboard/proforma/new",
                icon: PiNewspaperClippingLight,
                iconActive: PiNewspaperClippingFill,
            },
        ],
    },

    // ==================== وصولی‌ها (ادمین + CommercialSpecialist) ====================
    {
        name: "وصولی",
        icon: GoDotFill,
        iconActive: GoDotFill,
        roles: ["admin", "CommercialSpecialist"],
        children: [
            {
                name: "لیست وصولی‌ها",
                href: "/dashboard/receipts",
                icon: IoDocumentsOutline,
                iconActive: IoDocuments,
            },
            {
                name: "ثبت وصولی جدید",
                href: "/dashboard/receipts/new",
                icon: IoReceiptOutline,
                iconActive: IoReceipt,
            },
        ],
    },

    // ==================== بررسی نظرات (ادمین) ====================
    {
        name: "بررسی نظرات",
        href: "/dashboard/reviews",
        icon: LuClipboardCheck,
        iconActive: FaClipboardCheck,
        roles: ["admin", "CommercialSpecialist", "MaintenanceSpecialist"],
        badgeKey: "pendingReviews",
    },

    // ==================== بررسی تیکت‌ها (همه بجز کاربر) ====================
    {
        name: "بررسی تیکت ها",
        href: "/dashboard/ticketInbox",
        icon: BiMessage,
        iconActive: BiSolidMessage,
        roles: ["admin", "CommercialSpecialist", "MaintenanceSpecialist"],
        badgeKey: "openTickets",
    },

    // ==================== گزارشات (ادمین) ====================
    {
        name: "گزارشات",
        href: "/dashboard/reports",
        icon: TbReportAnalytics,
        iconActive: TbReportAnalyticsFilled,
        roles: ["admin"],
    },

    // ==================== کاربر عادی: ثبت نظر ====================
    {
        name: "ثبت نظر",
        href: "/dashboard/reviews/new",
        icon: FaRegStar,
        iconActive: FaStar,
        roles: ["user"],
        exact: true,
    },

    // ==================== کاربر عادی: نظرات من ====================
    {
        name: "نظرات من",
        href: "/dashboard/my-reviews",
        icon: LuClipboardCheck,
        iconActive: FaClipboardCheck,
        roles: ["user"],
        exact: true,
    },
    // ==================== کاربر عادی: قراردادهای من ====================
    {
        name: "قراردادهای من",
        href: "/dashboard/my-contracts",
        icon: IoDocumentsOutline,
        iconActive: IoDocuments,
        roles: ["user"],
        exact: true,
        badgeKey: "pendingContracts",
    },

    // ==================== کاربر عادی: پیش‌فاکتورهای من ====================
    {
        name: "پیش‌فاکتورهای من",
        href: "/dashboard/my-proformas",
        icon: PiNewspaperClippingLight,
        iconActive: PiNewspaperClippingFill,
        roles: ["user"],
        exact: true,
        badgeKey: "pendingProformas",
    },

    // ==================== کاربر عادی: درخواست پشتیبانی ====================
    {
        name: "درخواست پشتیبانی",
        href: "/dashboard/tickets/new",
        icon: RiHeadphoneLine,
        iconActive: RiHeadphoneFill,
        roles: ["user"],
    },
    // ==================== بررسی تیکت‌ها (کاربر) ====================
    {
        name: "درخواست پشتیبانی",
        href: "/dashboard/tickets",
        icon: BiMessage,
        iconActive: BiSolidMessage,
        roles: ["user"],
    },

    // ==================== کاربر عادی: پیگیری پشتیبانی ====================
    {
        name: "پیگیری پشتیبانی",
        href: "/dashboard/my-tickets",
        icon: BsSearch,
        iconActive: BsSearch,
        roles: ["user"],
    },

    // ==================== کاربر عادی: فاکتورهای من ====================
    {
        name: "فاکتورهای من",
        href: "/dashboard/my-invoices",
        icon: FaFileInvoice,
        iconActive: FaFileInvoice,
        roles: ["user"],
        exact: true,
    },

    // ==================== کاربر عادی: گزارشات من ====================
    {
        name: "گزارشات من",
        href: "/dashboard/my-reports",
        icon: TbReportAnalytics,
        iconActive: TbReportAnalyticsFilled,
        roles: ["user"],
    },

    // ==================== مشترک: ویرایش اطلاعات ====================
    {
        name: "ویرایش اطلاعات",
        href: "/dashboard/profile/edit",
        icon: TbEdit,
        iconActive: TbEditFilled,
        roles: ALL_ROLES,
    },

    // ==================== مشترک: قوانین و مقررات ====================
    {
        name: "قوانین و مقررات",
        href: "/dashboard/rules",
        icon: IoDocumentOutline,
        iconActive: IoDocument,
        roles: ALL_ROLES,
    },
];
