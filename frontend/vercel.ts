import {
    routes,
    type VercelConfig,
} from "@vercel/config/v1";

const backendUrl = process.env.BACKEND_URL;

if (!backendUrl?.trim()) {
    throw new Error(
        "BACKEND_URL is required for deployment."
    );
}

const backend = new URL(backendUrl.trim());

if (
    backend.protocol !== "https:" ||
    backend.username ||
    backend.password ||
    backend.pathname !== "/" ||
    backend.search ||
    backend.hash
) {
    throw new Error(
        "BACKEND_URL must be a valid HTTPS origin."
    );
}

export const config = {
    framework: "vite",

    buildCommand: "npm run build",

    outputDirectory: "dist",

    // API proxy and React Router navigation
    rewrites: [
        routes.rewrite(
            "/api/(.*)",
            `${backend.origin}/api/$1`
        ),

        routes.rewrite(
            "/(.*)",
            "/index.html"
        ),
    ],

    // Website security headers
    headers: [
        {
            source: "/(.*)",
            headers: [
                {
                    key: "X-Content-Type-Options",
                    value: "nosniff",
                },
                {
                    key: "X-Frame-Options",
                    value: "DENY",
                },
                {
                    key: "Referrer-Policy",
                    value: "strict-origin-when-cross-origin",
                },
                {
                    key: "Permissions-Policy",
                    value: "camera=(), microphone=(), geolocation=()",
                },
            ],
        },

        // Prevent admin pages from being indexed
        {
            source: "/admin/:path*",
            headers: [
                {
                    key: "X-Robots-Tag",
                    value: "noindex, nofollow",
                },
                {
                    key: "Cache-Control",
                    value: "private, no-store",
                },
            ],
        },

        // Prevent login page indexing
        {
            source: "/login",
            headers: [
                {
                    key: "X-Robots-Tag",
                    value: "noindex, nofollow",
                },
                {
                    key: "Cache-Control",
                    value: "private, no-store",
                },
            ],
        },
    ],
} satisfies VercelConfig;
