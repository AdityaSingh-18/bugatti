import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";

if (existsSync(".env.local")) {
    loadEnvFile(".env.local");
}

// Read required environment variable
export const getRequiredEnv = (
    name: string
): string => {
    const value = process.env[name];

    if (!value?.trim()) {
        throw new Error(
            `${name} is missing. Check your environment variables.`
        );
    }

    return value;
};

// Detect production environment
export const isProduction =
    process.env.NODE_ENV === "production" ||
    process.env.VERCEL === "1";

// Validate application origin
export const getRequiredOrigin = (
    name: string
): string => {
    const value = getRequiredEnv(name).trim();

    let url: URL;

    try {
        url = new URL(value);
    } catch {
        throw new Error(
            `${name} must contain a valid URL.`
        );
    }

    // Restrict supported protocols
    if (
        url.protocol !== "http:" &&
        url.protocol !== "https:"
    ) {
        throw new Error(
            `${name} must use HTTP or HTTPS.`
        );
    }

    // Reject credentials, paths and query parameters
    if (
        url.username ||
        url.password ||
        url.pathname !== "/" ||
        url.search ||
        url.hash
    ) {
        throw new Error(
            `${name} must contain only the application origin.`
        );
    }

    // Require HTTPS in production
    if (
        isProduction &&
        url.protocol !== "https:"
    ) {
        throw new Error(
            `${name} must use HTTPS in production.`
        );
    }

    return url.origin;
};
