import { isIP } from "node:net";

import type {
    FastifyRequest,
    FastifyReply,
} from "fastify";

import { auth } from "../auth/auth.js";

import { getRequiredOrigin } from "../config/env.js";

const authUrl = getRequiredOrigin("BETTER_AUTH_URL");

const frontendOrigin = getRequiredOrigin("FRONTEND_URL");

type AuthEndpoint =
    | "/sign-in/email"
    | "/get-session"
    | "/sign-out";

type AuthSessionResponse = {
    user: {
        id: string;
        name: string;
        email: string;
        image?: string | null;
        role: string;
        isActive: boolean;
        mustChangePassword: boolean;
    };
    session: {
        id: string;
        expiresAt: string;
    };
};

// Resolve client IP for authentication rate limiting
const getClientIP = (
    request: FastifyRequest
): string => {
    // Use Vercel-managed forwarding headers
    if (process.env.VERCEL === "1") {
        const forwardedIP =
            request.headers["x-vercel-forwarded-for"];

        if (typeof forwardedIP === "string") {
            const address = forwardedIP.trim();

            if (isIP(address)) {
                return address;
            }
        }
    }

    // Use the direct connection address locally
    return request.ip;
};

// Create Better Auth request headers
const createAuthHeaders = (
    request: FastifyRequest
) => {
    const headers = new Headers();

    const {
        cookie,
        origin,
        referer,
    } = request.headers;

    if (cookie) {
        headers.set("cookie", cookie);
    }

    if (origin) {
        headers.set("origin", origin);
    }

    if (referer) {
        headers.set("referer", referer);
    }

    const userAgent = request.headers["user-agent"];

    if (userAgent) {
        headers.set("user-agent", userAgent);
    }

    headers.set("accept", "application/json");

    headers.set(
        "x-forwarded-for",
        getClientIP(request)
    );

    if (request.method === "POST") {
        headers.set(
            "content-type",
            "application/json"
        );
    }

    return headers;
};

// Forward authentication cookies
const forwardAuthCookies = (
    response: Response,
    reply: FastifyReply
) => {
    const cookies = response.headers.getSetCookie();

    if (cookies.length > 0) {
        reply.header("Set-Cookie", cookies);
    }
};

// Format authentication errors
const getAuthErrorMessage = (
    status: number,
    endpoint: AuthEndpoint
) => {
    if (status === 429) {
        return "Too many attempts. Please try again later.";
    }

    if (
        endpoint === "/sign-in/email" &&
        (
            status === 400 ||
            status === 401 ||
            status === 403
        )
    ) {
        return "Unable to sign in. Check your credentials or contact your administrator.";
    }

    if (status === 401) {
        return "Authentication required.";
    }

    if (status === 403) {
        return "Access denied.";
    }

    if (status >= 500) {
        return "Authentication service is temporarily unavailable.";
    }

    return "Unable to complete the authentication request.";
};

// Process Better Auth requests
const handleAuthRequest = async (
    request: FastifyRequest,
    reply: FastifyReply,
    endpoint: AuthEndpoint
) => {
    reply.header(
        "Cache-Control",
        "private, no-store"
    );

    try {
        // Validate origin for authentication mutations
        if (
            request.method === "POST" &&
            request.headers.origin !== frontendOrigin
        ) {
            return reply.code(403).send({
                success: false,
                message: "Invalid request origin.",
            });
        }

        const url = new URL(
            `/api/auth${endpoint}`,
            authUrl
        );

        const headers = createAuthHeaders(request);

        const authRequest = new Request(url, {
            method: request.method,
            headers,
            ...(request.method === "POST"
                ? {
                    body: JSON.stringify(
                        request.body ?? {}
                    ),
                }
                : {}),
        });

        const response = await auth.handler(
            authRequest
        );

        // Preserve session and logout cookies
        forwardAuthCookies(response, reply);

        // Preserve rate limit retry information
        const retryAfter = response.headers.get("retry-after");

        if (retryAfter) {
            reply.header("Retry-After", retryAfter);
        }

        // Handle unsuccessful authentication requests
        if (!response.ok) {
            const responseStatus =
                response.status >= 400
                    ? response.status
                    : 400;

            // Keep credential failures consistent
            const status =
                endpoint === "/sign-in/email" &&
                (
                    responseStatus === 400 ||
                    responseStatus === 401 ||
                    responseStatus === 403
                )
                    ? 401
                    : responseStatus;

            return reply.code(status).send({
                success: false,
                message: getAuthErrorMessage(
                    status,
                    endpoint
                ),
            });
        }

        // Return safe session information
        if (endpoint === "/get-session") {
            const result = await response.json() as
                | AuthSessionResponse
                | null;

            // Missing or expired session
            if (!result?.user || !result?.session) {
                return reply.code(200).send({
                    success: true,
                    data: null,
                });
            }

            // Reject disabled accounts
            if (result.user.isActive !== true) {
                return reply.code(403).send({
                    success: false,
                    message: "Your account has been disabled.",
                });
            }

            // Reject unsupported account roles
            if (
                result.user.role !== "super_admin" &&
                result.user.role !== "admin" &&
                result.user.role !== "demo"
            ) {
                return reply.code(403).send({
                    success: false,
                    message: "Access denied.",
                });
            }

            // Validate session expiration
            const expiresAt = Date.parse(
                result.session.expiresAt
            );

            if (
                !Number.isFinite(expiresAt) ||
                expiresAt <= Date.now()
            ) {
                return reply.code(200).send({
                    success: true,
                    data: null,
                });
            }

            return reply.code(200).send({
                success: true,
                data: {
                    user: {
                        id: result.user.id,
                        name: result.user.name,
                        email: result.user.email,
                        image: result.user.image ?? null,
                        role: result.user.role,
                        isActive: result.user.isActive,
                        mustChangePassword:
                            result.user.mustChangePassword,
                    },
                    session: {
                        id: result.session.id,
                        expiresAt: result.session.expiresAt,
                    },
                },
            });
        }

        // Successful sign in or sign out
        return reply.code(200).send({
            success: true,
            data: null,
            message: endpoint === "/sign-in/email"
                ? "Signed in successfully."
                : "Signed out successfully.",
        });
    } catch (error) {
        request.log.error(
            {
                errorName: error instanceof Error
                    ? error.name
                    : "UnknownError",
            },
            "Authentication operation failed"
        );

        return reply.code(500).send({
            success: false,
            message: "Unable to complete authentication.",
        });
    }
};

// Sign in with email and password
export const signIn = async (
    request: FastifyRequest,
    reply: FastifyReply
) => {
    return handleAuthRequest(
        request,
        reply,
        "/sign-in/email"
    );
};

// Retrieve the current session
export const getSession = async (
    request: FastifyRequest,
    reply: FastifyReply
) => {
    return handleAuthRequest(
        request,
        reply,
        "/get-session"
    );
};

// Sign out
export const signOut = async (
    request: FastifyRequest,
    reply: FastifyReply
) => {
    return handleAuthRequest(
        request,
        reply,
        "/sign-out"
    );
};
