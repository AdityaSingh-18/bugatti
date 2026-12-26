import { randomUUID } from "node:crypto";

import {
    and,
    eq,
    gt,
    sql,
} from "drizzle-orm";

import { auth } from "../auth/auth.js";

import { db } from "../db/index.js";

import {
    withTransaction,
    type DatabaseTransaction,
} from "../db/transaction.js";

import {
    user,
    account,
    session,
    rateLimit,
} from "../db/schema/index.js";

import type {
    UpdateProfileInput,
    ChangePasswordInput,
} from "../validators/account.validator.js";

import type { AccountUser } from "../middleware/account.middleware.js";

const PASSWORD_CHANGE_LIMIT = 5;
const PASSWORD_CHANGE_WINDOW = 60_000;

// Account service error
export class AccountServiceError extends Error {
    readonly statusCode: number;

    constructor(message: string, statusCode: number) {
        super(message);

        this.name = "AccountServiceError";
        this.statusCode = statusCode;
    }
}

// Limit password change attempts
const checkPasswordChangeLimit = async (
    userId: string
) => {
    const now = Date.now();
    const windowStart = now - PASSWORD_CHANGE_WINDOW;

    const key = `cms:account:password-change:${userId}`;

    const [record] = await db
        .insert(rateLimit)
        .values({
            id: randomUUID(),
            key,
            count: 1,
            lastRequest: now,
        })
        .onConflictDoUpdate({
            target: rateLimit.key,
            set: {
                count: sql`
                    CASE
                        WHEN ${rateLimit.lastRequest} <= ${windowStart}
                        THEN 1
                        ELSE ${rateLimit.count} + 1
                    END
                `,
                lastRequest: sql`
                    CASE
                        WHEN ${rateLimit.lastRequest} <= ${windowStart}
                        THEN ${now}
                        ELSE ${rateLimit.lastRequest}
                    END
                `,
            },
        })
        .returning({
            count: rateLimit.count,
        });

    if (!record) {
        throw new AccountServiceError(
            "Unable to verify password change limits.",
            500
        );
    }

    if (record.count > PASSWORD_CHANGE_LIMIT) {
        throw new AccountServiceError(
            "Too many password change attempts. Please try again in a minute.",
            429
        );
    }
};

// Lock and validate the authenticated account
const lockCurrentAccount = async (
    tx: DatabaseTransaction,
    currentUser: AccountUser
) => {
    const [existingUser] = await tx
        .select({
            id: user.id,
            role: user.role,
            isActive: user.isActive,
            mustChangePassword: user.mustChangePassword,
        })
        .from(user)
        .where(
            eq(user.id, currentUser.id)
        )
        .for("update")
        .limit(1);

    if (
        !existingUser ||
        !existingUser.isActive ||
        (
            existingUser.role !== "super_admin" &&
            existingUser.role !== "admin"
        )
    ) {
        throw new AccountServiceError(
            "Account access denied.",
            403
        );
    }

    // Recheck the session after acquiring the account lock
    const [existingSession] = await tx
        .select({
            id: session.id,
        })
        .from(session)
        .where(
            and(
                eq(session.id, currentUser.sessionId),
                eq(session.userId, currentUser.id),
                gt(session.expiresAt, new Date())
            )
        )
        .for("update")
        .limit(1);

    if (!existingSession) {
        throw new AccountServiceError(
            "Your session has expired. Please sign in again.",
            401
        );
    }

    return existingUser;
};

// Update own profile
export const updateAccountProfile = async (
    currentUser: AccountUser,
    input: UpdateProfileInput
) => {
    return withTransaction(async (tx) => {
        const existingUser = await lockCurrentAccount(
            tx,
            currentUser
        );

        if (existingUser.mustChangePassword) {
            throw new AccountServiceError(
                "Please change your temporary password first.",
                403
            );
        }

        const [updatedUser] = await tx
            .update(user)
            .set({
                name: input.name,
                updatedAt: new Date(),
            })
            .where(
                eq(user.id, currentUser.id)
            )
            .returning({
                id: user.id,
                name: user.name,
                email: user.email,
                image: user.image,
                role: user.role,
                updatedAt: user.updatedAt,
            });

        if (!updatedUser) {
            throw new AccountServiceError(
                "Unable to update your profile.",
                409
            );
        }

        return updatedUser;
    });
};

// Change own password
export const changeAccountPassword = async (
    currentUser: AccountUser,
    input: ChangePasswordInput
) => {
    // Restrict password verification attempts
    await checkPasswordChangeLimit(currentUser.id);

    // Retrieve current password credentials
    const [credentials] = await db
        .select({
            id: account.id,
            password: account.password,
        })
        .from(account)
        .where(
            and(
                eq(account.userId, currentUser.id),
                eq(account.providerId, "credential")
            )
        )
        .limit(1);

    if (!credentials?.password) {
        throw new AccountServiceError(
            "Password authentication is unavailable for this account.",
            409
        );
    }

    const context = await auth.$context;

    // Verify current password
    const isValidPassword = await context.password.verify({
        hash: credentials.password,
        password: input.currentPassword,
    });

    if (!isValidPassword) {
        throw new AccountServiceError(
            "Your current password is incorrect.",
            400
        );
    }

    // Prevent equivalent passwords from being reused
    const isSamePassword = await context.password.verify({
        hash: credentials.password,
        password: input.newPassword,
    });

    if (isSamePassword) {
        throw new AccountServiceError(
            "New password must be different from your current password.",
            400
        );
    }

    // Hash new password before acquiring database locks
    const passwordHash = await context.password.hash(
        input.newPassword
    );

    const previousPasswordHash = credentials.password;

    return withTransaction(async (tx) => {
        await lockCurrentAccount(tx, currentUser);

        const now = new Date();

        // Prevent overwriting a concurrent password reset
        const [updatedCredentials] = await tx
            .update(account)
            .set({
                password: passwordHash,
                updatedAt: now,
            })
            .where(
                and(
                    eq(account.id, credentials.id),
                    eq(account.userId, currentUser.id),
                    eq(account.providerId, "credential"),
                    eq(account.password, previousPasswordHash)
                )
            )
            .returning({
                id: account.id,
            });

        if (!updatedCredentials) {
            throw new AccountServiceError(
                "Your credentials have changed. Please sign in again.",
                409
            );
        }

        // Complete mandatory password replacement
        const [updatedUser] = await tx
            .update(user)
            .set({
                mustChangePassword: false,
                updatedAt: now,
            })
            .where(
                eq(user.id, currentUser.id)
            )
            .returning({
                id: user.id,
            });

        if (!updatedUser) {
            throw new AccountServiceError(
                "Unable to update account security.",
                409
            );
        }

        // Revoke all existing sessions
        await tx
            .delete(session)
            .where(
                eq(session.userId, currentUser.id)
            );

        return {
            passwordChanged: true,
            requiresSignIn: true,
        };
    });
};
