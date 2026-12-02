/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: false,

    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: "randomuser.me",
                pathname: "/api/portraits/**",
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
