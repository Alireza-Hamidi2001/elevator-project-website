"use client";

import { useEffect, useState } from "react";
import { FaAngleUp, FaHeadset } from "react-icons/fa";
import ContactModal from "./contactModal/ContactModal";
import ResumeFile from "./ResumeFile";
import FloatingButton from "./FloatingButton";

function UpBtn() {
    const [isVisible, setIsVisible] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsVisible(window.scrollY > 400);
        };
        window.addEventListener("scroll", handleScroll, { passive: true });
        handleScroll();
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <>
            {/* dir=rtl: آیکون سمت راست می‌ماند و متن به سمت چپ باز می‌شود */}
            <div
                dir="rtl"
                className="fixed bottom-4 right-4 z-30 flex flex-col items-start gap-3 md:bottom-6 md:right-6"
            >
                {/* ۱) پشتیبانی */}
                <FloatingButton
                    onClick={() => setIsModalOpen(true)}
                    icon={FaHeadset}
                    label="ارتباط با پشتیبانی"
                    // لرزش کوچک و تکرارشونده؛ با هاور متوقف می‌شود
                    iconClassName="animate-wiggle group-hover:animate-none motion-reduce:animate-none"
                />

                {/* ۲) رزومه */}
                <ResumeFile />

                {/* ۳) بازگشت به بالا */}
                <FloatingButton
                    onClick={scrollToTop}
                    icon={FaAngleUp}
                    label="بازگشت به بالا"
                    variant="dark"
                    iconClassName="transition-transform duration-300 group-hover:-translate-y-0.5"
                    inert={!isVisible}
                    className={
                        isVisible
                            ? "translate-y-0 opacity-100 pointer-events-auto"
                            : "translate-y-4 opacity-0 pointer-events-none"
                    }
                />
            </div>

            {/* مودال */}
            <ContactModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />
        </>
    );
}

export default UpBtn;
