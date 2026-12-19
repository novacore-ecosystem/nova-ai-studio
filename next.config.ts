import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    transpilePackages: [
        "@novacore-ecosystem/frontend-next-shadcn",
        "@novacore-ecosystem/frontend-foundation",
    ],
};

export default nextConfig;
