import type {
    FastifyRequest,
    FastifyReply,
} from "fastify";

import { auth } from "../auth/auth.js";

import { getRequiredEnv } from "../config/env.js";

import type { UserRole } from "../db/schema/index.js";

const frontendOrigin = new URL(
    getRequiredEnv("FRONTEND_URL")
).origin;

// Authenticated CMS user
export type AuthenticatedUser = {
    id: string;
    name: string;
    email: string;
    role: UserRole;
};

// Extend Fastify request
declare module "fastify" {
    interface FastifyRequest {
        authUser: AuthenticatedUser | null;
    }
}

// Validate CMS role
const isValidRole = (
    role: unknown
): role is UserRole => {
    return (
        role === "super_admin" ||
        role === "admin" ||
        role === "demo"
    );
};

// Check read-only requests
const isReadRequest = (
    method: string
) => {
    return method === "GET" || method === "HEAD";
};

// Require authenticated CMS access
export const requireAdminAccess = async (
    request: FastifyRequest,
    reply: FastifyReply
) => {
    reply.header("Cache-Control", "private, no-store");

    const cookie = request.headers.cookie;

    // Reject requests without authentication cookies
    if (!cookie) {
        return reply.code(401).send({
            success: false,
            message: "Authentication required.",
        });
    }

    const headers = new Headers();

    headers.set("cookie", cookie);

    // Retrieve the current session
    const currentSession = await auth.api.getSession({
        headers,
        query: {
            disableCookieCache: true,
            disableRefresh: true,
        },
    });

    // Reject invalid or expired sessions
    if (!currentSession) {
        return reply.code(401).send({
            success: false,
            message: "Your session has expired. Please sign in again.",
        });
    }

    const { user } = currentSession;

    // Reject disabled accounts
    if (user.isActive !== true) {
        return reply.code(403).send({
            success: false,
            message: "Your account has been disabled.",
        });
    }

    // Reject unknown roles
    if (!isValidRole(user.role)) {
        return reply.code(403).send({
            success: false,
            message: "You do not have permission to access the CMS.",
        });
    }

    // Require temporary password replacement
    if (user.mustChangePassword !== false) {
        return reply.code(403).send({
            success: false,
            message: "Please change your password before continuing.",
        });
    }

    // Protect all content mutations
    if (!isReadRequest(request.method)) {
        // Validate request origin
        if (request.headers.origin !== frontendOrigin) {
            return reply.code(403).send({
                success: false,
                message: "Invalid request origin.",
            });
        }

        // Restrict demo accounts to read-only access
        if (user.role === "demo") {
            return reply.code(403).send({
                success: false,
                message: "Demo accounts have read-only access.",
            });
        }
    }

    // Attach the authenticated user to the request
    request.authUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
    };
};

// Require Super Admin privileges
export const requireSuperAdmin = async (
    request: FastifyRequest,
    reply: FastifyReply
) => {
    if (!request.authUser) {
        return reply.code(401).send({
            success: false,
            message: "Authentication required.",
        });
    }

    if (request.authUser.role !== "super_admin") {
        return reply.code(403).send({
            success: false,
            message: "Super Admin access required.",
        });
    }
};
