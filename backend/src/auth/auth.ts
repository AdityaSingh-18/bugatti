import { getRequiredEnv } from "../config/env.js";

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";

import { db } from "../db/index.js";
import * as schema from "../db/schema/index.js";

const authSecret = getRequiredEnv("BETTER_AUTH_SECRET");
const authUrl = getRequiredEnv("BETTER_AUTH_URL");
const frontendUrl = getRequiredEnv("FRONTEND_URL");

if (authSecret.length < 32) {
    throw new Error(
        "BETTER_AUTH_SECRET must contain at least 32 characters."
    );
}

export const auth = betterAuth({
    appName: "Bugatti CMS",
    baseURL: authUrl,
    basePath: "/api/auth",

    secret: authSecret,

    trustedOrigins: [
        frontendUrl,
    ],

    // Neon PostgreSQL database
    database: drizzleAdapter(db, {
        provider: "pg",
        schema,
    }),

    // Email and password authentication
    emailAndPassword: {
        enabled: true,
        disableSignUp: true,
        minPasswordLength: 12,
        maxPasswordLength: 128,
        requireEmailVerification: false,
    },

    // Database-backed sessions
    session: {
        expiresIn: 60 * 60 * 24 * 7,
        updateAge: 60 * 60 * 24,

        cookieCache: {
            enabled: false,
        },
    },

    // Additional CMS account fields
    user: {
        additionalFields: {
            role: {
                type: "string",
                required: true,
                defaultValue: "demo",
                input: false,
            },

            isActive: {
                type: "boolean",
                required: true,
                defaultValue: true,
                input: false,
            },

            mustChangePassword: {
                type: "boolean",
                required: true,
                defaultValue: false,
                input: false,
            },

            lastLoginAt: {
                type: "date",
                required: false,
                input: false,
            },
        },
    },

    // Authentication rate limiting
    rateLimit: {
        enabled: true,
        storage: "database",
        window: 60,
        max: 100,

        customRules: {
            "/sign-in/email": {
                window: 60,
                max: 10,
            },
        },
    },

    // Cookie security
    advanced: {
        cookiePrefix: "bugatti-cms",

        useSecureCookies: process.env.NODE_ENV === "production",

        defaultCookieAttributes: {
            httpOnly: true,
            sameSite: "lax",
            path: "/",
        },
    },
});
