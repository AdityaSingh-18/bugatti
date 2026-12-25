import { randomUUID } from "node:crypto";

import { eq, or } from "drizzle-orm";

import { auth } from "../auth/auth.js";

import { withTransaction } from "../db/transaction.js";

import {
    user,
    account,
} from "../db/schema/index.js";

type ProvisionRole = "super_admin" | "demo";

type ProvisionAccountInput = {
    name: string;
    email: string;
    password: string;
    role: ProvisionRole;
};

// Private account provisioning error
export class ProvisionAccountError extends Error {
    constructor(message: string) {
        super(message);

        this.name = "ProvisionAccountError";
    }
}

// Validate and normalize email
export const normalizeAccountEmail = (
    value: string
) => {
    const email = value.trim().toLowerCase();

    if (
        email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
        throw new ProvisionAccountError(
            "Enter a valid email address."
        );
    }

    return email;
};

// Validate account password
export const validateAccountPassword = (
    value: string
) => {
    if (value.length < 12 || value.length > 128) {
        throw new ProvisionAccountError(
            "Password must contain between 12 and 128 characters."
        );
    }

    if (!value.trim()) {
        throw new ProvisionAccountError(
            "Password cannot contain only whitespace."
        );
    }
};

// Create a private CMS account
export const provisionAccount = async (
    input: ProvisionAccountInput
) => {
    const name = input.name.trim().normalize("NFC");

    const email = normalizeAccountEmail(
        input.email
    );

    if (!name || name.length > 100) {
        throw new ProvisionAccountError(
            "Name must contain between 1 and 100 characters."
        );
    }

    if (
        input.role !== "super_admin" &&
        input.role !== "demo"
    ) {
        throw new ProvisionAccountError(
            "Invalid provisioning role."
        );
    }

    validateAccountPassword(input.password);

    // Use Better Auth's configured password hashing
    const context = await auth.$context;

    const passwordHash = await context.password.hash(
        input.password
    );

    try {
        return await withTransaction(async (tx) => {
            // Check for an existing account
            const existingUsers = await tx
                .select({
                    id: user.id,
                    email: user.email,
                    role: user.role,
                })
                .from(user)
                .where(
                    or(
                        eq(user.email, email),
                        eq(user.role, input.role)
                    )
                );

            if (
                existingUsers.some(
                    (item) => item.role === input.role
                )
            ) {
                throw new ProvisionAccountError(
                    input.role === "super_admin"
                        ? "A Super Admin account already exists."
                        : "A Demo account already exists."
                );
            }

            if (
                existingUsers.some(
                    (item) => item.email === email
                )
            ) {
                throw new ProvisionAccountError(
                    "An account with this email already exists."
                );
            }

            const userId = randomUUID();

            const now = new Date();

            // Create user identity
            const [createdUser] = await tx
                .insert(user)
                .values({
                    id: userId,
                    name,
                    email,
                    emailVerified: false,
                    role: input.role,
                    isActive: true,
                    mustChangePassword: false,
                    createdAt: now,
                    updatedAt: now,
                })
                .returning({
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                });

            if (!createdUser) {
                throw new ProvisionAccountError(
                    "Unable to create the user account."
                );
            }

            // Create Better Auth credential account
            const [createdAccount] = await tx
                .insert(account)
                .values({
                    id: randomUUID(),
                    userId,
                    accountId: userId,
                    providerId: "credential",
                    password: passwordHash,
                    createdAt: now,
                    updatedAt: now,
                })
                .returning({
                    id: account.id,
                });

            if (!createdAccount) {
                throw new ProvisionAccountError(
                    "Unable to create authentication credentials."
                );
            }

            return createdUser;
        });
    } catch (error) {
        if (error instanceof ProvisionAccountError) {
            throw error;
        }

        const databaseError = error as {
            code?: string;
            constraint?: string;
            cause?: {
                code?: string;
                constraint?: string;
            };
        } | null;

        const code =
            databaseError?.cause?.code ??
            databaseError?.code;

        const constraint =
            databaseError?.cause?.constraint ??
            databaseError?.constraint;

        if (code === "23505") {
            if (constraint === "user_single_super_admin_idx") {
                throw new ProvisionAccountError(
                    "A Super Admin account already exists."
                );
            }

            if (constraint === "user_single_demo_idx") {
                throw new ProvisionAccountError(
                    "A Demo account already exists."
                );
            }

            throw new ProvisionAccountError(
                "An account with these details already exists."
            );
        }

        throw error;
    }
};

// Handle private provisioning failures
export const handleProvisionError = (
    error: unknown
) => {
    if (error instanceof ProvisionAccountError) {
        console.error(`\n${error.message}`);
    } else if (
        error instanceof Error &&
        (
            error.name === "ExitPromptError" ||
            error.name === "AbortPromptError"
        )
    ) {
        console.log("\nAccount creation cancelled.");

        return;
    } else {
        console.error(
            "\nAccount creation failed. Check your database and authentication configuration."
        );

        if (error instanceof Error) {
            console.error(`Error type: ${error.name}`);
        }
    }

    process.exitCode = 1;
};
