/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: false,
    experimental: {
        staleTimes: { dynamic: 60 }, // ثانیه
    },

    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: "uqxbogquqlphmvgtmwsk.supabase.co",
                port: "",
                pathname: "/storage/v1/object/public/**",
            },
        ],
    },
    async headers() {
        return [
            {
                source: "/resume-abadis.pdf",
                headers: [
                    {
                        key: "Content-Disposition",
                        value: 'attachment; filename="resume-abadis.pdf"',
                    },
                ],
            },
        ];
    },
};
export default nextConfig;
