import {
    randomBytes,
    randomUUID,
} from "node:crypto";

import {
    and,
    desc,
    eq,
} from "drizzle-orm";

import { auth } from "../auth/auth.js";

import { db } from "../db/index.js";
import { withTransaction, type DatabaseTransaction } from "../db/transaction.js";

import {
    user,
    account,
    session,
} from "../db/schema/index.js";

import type { CreateAdministratorInput } from "../validators/administrator.validator.js";

// Administrator service error
export class AdministratorServiceError extends Error {
    readonly statusCode: number;

    constructor(message: string, statusCode: number) {
        super(message);

        this.name = "AdministratorServiceError";
        this.statusCode = statusCode;
    }
}

// Safe administrator response fields
const administratorFields = {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image,
    role: user.role,
    isActive: user.isActive,
    mustChangePassword: user.mustChangePassword,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
};

// Generate a secure temporary password
const generateTemporaryPassword = () => {
    return randomBytes(18).toString("base64url");
};

// Get all regular administrators
export const getAdministrators = async () => {
    return db
        .select(administratorFields)
        .from(user)
        .where(
            eq(user.role, "admin")
        )
        .orderBy(
            desc(user.createdAt),
            desc(user.id)
        );
};

// Create a regular administrator
export const createAdministrator = async (
    input: CreateAdministratorInput
) => {
    // Check for an existing email address
    const [existingUser] = await db
        .select({
            id: user.id,
        })
        .from(user)
        .where(
            eq(user.email, input.email)
        )
        .limit(1);

    if (existingUser) {
        throw new AdministratorServiceError(
            "An account with this email already exists.",
            409
        );
    }

    const temporaryPassword = generateTemporaryPassword();

    // Use Better Auth's configured password hashing
    const context = await auth.$context;

    const passwordHash = await context.password.hash(
        temporaryPassword
    );

    try {
        const administrator = await withTransaction(
            async (tx) => {
                const userId = randomUUID();

                const now = new Date();

                // Create administrator identity
                const [createdUser] = await tx
                    .insert(user)
                    .values({
                        id: userId,
                        name: input.name,
                        email: input.email,
                        emailVerified: false,
                        role: "admin",
                        isActive: true,
                        mustChangePassword: true,
                        createdAt: now,
                        updatedAt: now,
                    })
                    .returning(administratorFields);

                if (!createdUser) {
                    throw new AdministratorServiceError(
                        "Unable to create administrator.",
                        500
                    );
                }

                // Create password credentials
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
                    throw new AdministratorServiceError(
                        "Unable to create administrator credentials.",
                        500
                    );
                }

                return createdUser;
            }
        );

        return {
            administrator,
            temporaryPassword,
        };
    } catch (error) {
        if (error instanceof AdministratorServiceError) {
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

        // Handle concurrent duplicate email requests
        if (
            code === "23505" &&
            constraint === "user_email_unique"
        ) {
            throw new AdministratorServiceError(
                "An account with this email already exists.",
                409
            );
        }

        throw error;
    }
};

// Retrieve and lock a regular administrator
const lockAdministrator = async (
    tx: DatabaseTransaction,
    id: string
) => {
    const [administrator] = await tx
        .select(administratorFields)
        .from(user)
        .where(
            and(
                eq(user.id, id),
                eq(user.role, "admin")
            )
        )
        .for("update")
        .limit(1);

    if (!administrator) {
        throw new AdministratorServiceError(
            "Administrator not found.",
            404
        );
    }

    return administrator;
};

// Remove existing database sessions
const removeAdministratorSessions = async (
    tx: DatabaseTransaction,
    id: string
) => {
    const deletedSessions = await tx
        .delete(session)
        .where(
            eq(session.userId, id)
        )
        .returning({
            id: session.id,
        });

    return deletedSessions.length;
};

// Suspend or reactivate administrator
export const updateAdministratorStatus = async (
    id: string,
    isActive: boolean
) => {
    return withTransaction(async (tx) => {
        const administrator = await lockAdministrator(
            tx,
            id
        );

        if (administrator.isActive === isActive) {
            throw new AdministratorServiceError(
                isActive
                    ? "Administrator is already active."
                    : "Administrator is already suspended.",
                409
            );
        }

        const [updatedAdministrator] = await tx
            .update(user)
            .set({
                isActive,
                updatedAt: new Date(),
            })
            .where(
                and(
                    eq(user.id, id),
                    eq(user.role, "admin")
                )
            )
            .returning(administratorFields);

        if (!updatedAdministrator) {
            throw new AdministratorServiceError(
                "Unable to update administrator status.",
                409
            );
        }

        // Remove sessions when suspending an account
        const revokedSessions = isActive
            ? 0
            : await removeAdministratorSessions(tx, id);

        return {
            administrator: updatedAdministrator,
            revokedSessions,
        };
    });
};

// Reset administrator password
export const resetAdministratorPassword = async (
    id: string
) => {
    const temporaryPassword = generateTemporaryPassword();

    const context = await auth.$context;

    const passwordHash = await context.password.hash(
        temporaryPassword
    );

    return withTransaction(async (tx) => {
        await lockAdministrator(tx, id);

        const now = new Date();

        // Replace password credentials
        const updatedCredentials = await tx
            .update(account)
            .set({
                password: passwordHash,
                updatedAt: now,
            })
            .where(
                and(
                    eq(account.userId, id),
                    eq(account.providerId, "credential")
                )
            )
            .returning({
                id: account.id,
            });

        if (updatedCredentials.length !== 1) {
            throw new AdministratorServiceError(
                "Unable to update administrator credentials.",
                409
            );
        }

        // Require password replacement on next login
        const [updatedAdministrator] = await tx
            .update(user)
            .set({
                mustChangePassword: true,
                updatedAt: now,
            })
            .where(
                and(
                    eq(user.id, id),
                    eq(user.role, "admin")
                )
            )
            .returning(administratorFields);

        if (!updatedAdministrator) {
            throw new AdministratorServiceError(
                "Unable to reset administrator password.",
                409
            );
        }

        // Revoke existing sessions
        const revokedSessions = await removeAdministratorSessions(
            tx,
            id
        );

        return {
            administrator: updatedAdministrator,
            temporaryPassword,
            revokedSessions,
        };
    });
};

// Revoke all administrator sessions
export const revokeAdministratorSessions = async (
    id: string
) => {
    return withTransaction(async (tx) => {
        const administrator = await lockAdministrator(
            tx,
            id
        );

        const revokedSessions = await removeAdministratorSessions(
            tx,
            id
        );

        return {
            administrator,
            revokedSessions,
        };
    });
};

// Permanently delete administrator
export const deleteAdministrator = async (
    id: string
) => {
    return withTransaction(async (tx) => {
        await lockAdministrator(tx, id);

        const [deletedAdministrator] = await tx
            .delete(user)
            .where(
                and(
                    eq(user.id, id),
                    eq(user.role, "admin")
                )
            )
            .returning({
                id: user.id,
                name: user.name,
            });

        if (!deletedAdministrator) {
            throw new AdministratorServiceError(
                "Unable to delete administrator.",
                409
            );
        }

        return deletedAdministrator;
    });
};
