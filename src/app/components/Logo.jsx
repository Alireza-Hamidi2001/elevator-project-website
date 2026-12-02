// app/components/Logo.jsx
import Image from "next/image";
import Link from "next/link";

function Logo() {
    return (
        <Link
            href="/"
            className="relative w-[4rem] block"
        >
            <Image
                alt="لوگو"
                src="/Abadis-raw-black.png" 
                width={64} 
                height={64} 
                className="p-2 dark:hidden"
                priority
            />
            <Image
                alt="لوگو"
                src="/Abadis-raw-white.png"
                width={64}
                height={64}
                className="p-2 hidden dark:block"
                priority
            />
        </Link>
    );
}

export default Logo;
