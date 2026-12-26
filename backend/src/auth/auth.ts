import {
    getRequiredEnv,
    getRequiredOrigin,
    isProduction,
} from "../config/env.js";

import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";

import { eq } from "drizzle-orm";

import { db } from "../db/index.js";
import * as schema from "../db/schema/index.js";

const authSecret = getRequiredEnv("BETTER_AUTH_SECRET");

const authUrl = getRequiredOrigin("BETTER_AUTH_URL");
const frontendUrl = getRequiredOrigin("FRONTEND_URL");

const ADMIN_SESSION_DURATION = 60 * 60 * 24 * 7;
const DEMO_SESSION_DURATION = 60 * 60 * 2;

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
        expiresIn: ADMIN_SESSION_DURATION,
        disableSessionRefresh: true,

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

    // Authentication lifecycle
    databaseHooks: {
        session: {
            create: {
                // Validate account before creating a session
                before: async (session) => {
                    const [existingUser] = await db
                        .select({
                            id: schema.user.id,
                            role: schema.user.role,
                            isActive: schema.user.isActive,
                        })
                        .from(schema.user)
                        .where(
                            eq(schema.user.id, session.userId)
                        )
                        .limit(1);

                    if (
                        !existingUser ||
                        !existingUser.isActive
                    ) {
                        throw new APIError("FORBIDDEN", {
                            message: "Account access denied.",
                        });
                    }

                    if (
                        existingUser.role !== "super_admin" &&
                        existingUser.role !== "admin" &&
                        existingUser.role !== "demo"
                    ) {
                        throw new APIError("FORBIDDEN", {
                            message: "Account access denied.",
                        });
                    }

                    // Apply a shorter expiration for Demo sessions
                    if (existingUser.role === "demo") {
                        return {
                            data: {
                                ...session,
                                expiresAt: new Date(
                                    Date.now() +
                                    DEMO_SESSION_DURATION * 1000
                                ),
                            },
                        };
                    }

                    return {
                        data: session,
                    };
                },

                // Record successful login
                after: async (session) => {
                    try {
                        await db
                            .update(schema.user)
                            .set({
                                lastLoginAt: new Date(),
                            })
                            .where(
                                eq(schema.user.id, session.userId)
                            );
                    } catch {
                        console.error(
                            "Unable to update the last login timestamp."
                        );
                    }
                },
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

    // Cookie and client IP security
    advanced: {
        cookiePrefix: "bugatti-cms",

        useSecureCookies: isProduction,

        // Use the client IP supplied by our authentication controller
        ipAddress: {
            ipAddressHeaders: ["x-forwarded-for"],
        },

        defaultCookieAttributes: {
            httpOnly: true,
            sameSite: "lax",
            path: "/",
        },
    },
});
