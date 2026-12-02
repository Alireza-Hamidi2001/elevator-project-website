// components/contacts.js
import { FaTelegramPlane } from "react-icons/fa";

export const CONTACTS = [
    {
        id: "telegram",
        label: "تلگرام",
        value: "@abadis_support",
        href: "https://t.me/abadis_support",
        Icon: FaTelegramPlane,
    },
    {
        id: "eitaa",
        label: "ایتا",
        value: "@abadis_support",
        href: "https://eitaa.com/abadis_support",
        image: "/eita.png",
    },
    {
        id: "bale",
        label: "بله",
        value: "@abadis_support",
        href: "https://ble.ir/abadis_support",
        image: "/bale.png",
    },
];

// استایل مشترک باکس‌ها (مدال و کارت‌ها)
export const BOX =
    "border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800";
