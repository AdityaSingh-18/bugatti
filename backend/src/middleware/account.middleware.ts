import type {
    FastifyRequest,
    FastifyReply,
} from "fastify";

import { auth } from "../auth/auth.js";

import { getRequiredEnv } from "../config/env.js";

const frontendOrigin = new URL(
    getRequiredEnv("FRONTEND_URL")
).origin;

export type AccountUser = {
    id: string;
    sessionId: string;
    role: "super_admin" | "admin";
    mustChangePassword: boolean;
};

// Extend Fastify request
declare module "fastify" {
    interface FastifyRequest {
        accountUser: AccountUser | null;
    }
}

// Require authenticated account access
export const requireAccountAccess = async (
    request: FastifyRequest,
    reply: FastifyReply
) => {
    reply.header("Cache-Control", "private, no-store");

    const cookie = request.headers.cookie;

    if (!cookie) {
        return reply.code(401).send({
            success: false,
            message: "Authentication required.",
        });
    }

    // Validate request origin
    if (request.headers.origin !== frontendOrigin) {
        return reply.code(403).send({
            success: false,
            message: "Invalid request origin.",
        });
    }

    const headers = new Headers();

    headers.set("cookie", cookie);

    // Retrieve current authenticated session
    const currentSession = await auth.api.getSession({
        headers,
        query: {
            disableCookieCache: true,
            disableRefresh: true,
        },
    });

    if (!currentSession) {
        return reply.code(401).send({
            success: false,
            message: "Your session has expired. Please sign in again.",
        });
    }

    const { user, session } = currentSession;

    // Reject disabled accounts
    if (user.isActive !== true) {
        return reply.code(403).send({
            success: false,
            message: "Your account has been disabled.",
        });
    }

    // Restrict account changes to administrators
    if (
        user.role !== "super_admin" &&
        user.role !== "admin"
    ) {
        return reply.code(403).send({
            success: false,
            message: "You cannot modify this account.",
        });
    }

    // Reject incomplete account information
    if (typeof user.mustChangePassword !== "boolean") {
        return reply.code(403).send({
            success: false,
            message: "Unable to verify account permissions.",
        });
    }

    request.accountUser = {
        id: user.id,
        sessionId: session.id,
        role: user.role,
        mustChangePassword: user.mustChangePassword,
    };
};

// Require completed password setup
export const requireCompletedPasswordSetup = async (
    request: FastifyRequest,
    reply: FastifyReply
) => {
    if (!request.accountUser) {
        return reply.code(401).send({
            success: false,
            message: "Authentication required.",
        });
    }

    if (request.accountUser.mustChangePassword) {
        return reply.code(403).send({
            success: false,
            message: "Please change your temporary password first.",
        });
    }
};
