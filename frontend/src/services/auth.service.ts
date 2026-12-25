import { api } from "../lib/api";

import type {
    AuthSessionResponse,
    SignInInput,
    UserRole,
} from "../types/auth";

// Validate supported user roles
const isValidRole = (
    role: unknown
): role is UserRole => {
    return (
        role === "super_admin" ||
        role === "admin" ||
        role === "demo"
    );
};

// Sign in with email and password
export const signInUser = async (
    input: SignInInput
): Promise<void> => {
    await api<null>(
        "/auth/sign-in/email",
        {
            method: "POST",
            credentials: "include",

            headers: {
                "Content-Type": "application/json",
            },

            body: JSON.stringify({
                email: input.email.trim().toLowerCase(),
                password: input.password,
                rememberMe: input.rememberMe,
            }),
        }
    );
};

// Retrieve the current authenticated session
export const getCurrentSession = async (
    signal?: AbortSignal
): Promise<AuthSessionResponse | null> => {
    const response = await api<AuthSessionResponse | null>(
        "/auth/get-session",
        {
            method: "GET",
            credentials: "include",
            cache: "no-store",
            signal,
        }
    );

    if (response.data === null) {
        return null;
    }

    const { user, session } = response.data;

    if (
        !user ||
        !session ||
        typeof user.id !== "string" ||
        !user.id ||
        typeof user.name !== "string" ||
        typeof user.email !== "string" ||
        (
            user.image !== null &&
            typeof user.image !== "string"
        ) ||
        !isValidRole(user.role) ||
        typeof user.isActive !== "boolean" ||
        typeof user.mustChangePassword !== "boolean" ||
        typeof session.id !== "string" ||
        !session.id ||
        typeof session.expiresAt !== "string"
    ) {
        throw new Error("Invalid authentication response.");
    }

    if (!user.isActive) {
        throw new Error("Your account has been disabled.");
    }

    const expiresAt = Date.parse(session.expiresAt);

    if (!Number.isFinite(expiresAt)) {
        throw new Error("Invalid session expiration.");
    }

    if (expiresAt <= Date.now()) {
        return null;
    }

    return {
        user,
        session,
    };
};

// Sign out of the current session
export const signOutUser = async (): Promise<void> => {
    await api<null>(
        "/auth/sign-out",
        {
            method: "POST",
            credentials: "include",

            headers: {
                "Content-Type": "application/json",
            },

            body: JSON.stringify({}),
        }
    );
};
