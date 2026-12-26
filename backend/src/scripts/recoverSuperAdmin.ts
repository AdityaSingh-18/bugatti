import { randomBytes } from "node:crypto";

import { createInterface } from "node:readline/promises";

import {
    stdin,
    stdout,
} from "node:process";

import {
    and,
    eq,
} from "drizzle-orm";

import { auth } from "../auth/auth.js";

import { db } from "../db/index.js";

import { withTransaction } from "../db/transaction.js";

import {
    user,
    account,
    session,
} from "../db/schema/index.js";

import { getRequiredEnv } from "../config/env.js";

// Recovery script error
class RecoveryError extends Error {
    constructor(message: string) {
        super(message);

        this.name = "RecoveryError";
    }
}

// Generate a secure temporary password
const generateTemporaryPassword = () => {
    return randomBytes(18).toString("base64url");
};

// Retrieve the existing Super Admin
const getSuperAdmin = async () => {
    const administrators = await db
        .select({
            id: user.id,
            email: user.email,
            isActive: user.isActive,
        })
        .from(user)
        .where(
            eq(user.role, "super_admin")
        )
        .limit(2);

    if (administrators.length === 0) {
        throw new RecoveryError(
            "No Super Admin account exists."
        );
    }

    if (administrators.length !== 1) {
        throw new RecoveryError(
            "Unexpected Super Admin account configuration."
        );
    }

    const administrator = administrators[0];

    if (!administrator) {
        throw new RecoveryError(
            "Unable to retrieve the Super Admin account."
        );
    }

    if (!administrator.isActive) {
        throw new RecoveryError(
            "The Super Admin account is disabled."
        );
    }

    return administrator;
};

// Verify password credentials exist
const verifyCredentials = async (
    userId: string
) => {
    const credentials = await db
        .select({
            id: account.id,
        })
        .from(account)
        .where(
            and(
                eq(account.userId, userId),
                eq(account.providerId, "credential")
            )
        )
        .limit(2);

    if (credentials.length !== 1) {
        throw new RecoveryError(
            "Unable to verify Super Admin password credentials."
        );
    }
};

// Recover the existing Super Admin account
const recoverSuperAdmin = async (
    userId: string,
    email: string
) => {
    const temporaryPassword = generateTemporaryPassword();

    const context = await auth.$context;

    const passwordHash = await context.password.hash(
        temporaryPassword
    );

    const result = await withTransaction(async (tx) => {
        // Lock and revalidate the Super Admin account
        const [administrator] = await tx
            .select({
                id: user.id,
                email: user.email,
                isActive: user.isActive,
            })
            .from(user)
            .where(
                and(
                    eq(user.id, userId),
                    eq(user.email, email),
                    eq(user.role, "super_admin")
                )
            )
            .for("update")
            .limit(1);

        if (!administrator || !administrator.isActive) {
            throw new RecoveryError(
                "Super Admin account verification failed."
            );
        }

        const now = new Date();

        // Replace existing password credentials
        const updatedCredentials = await tx
            .update(account)
            .set({
                password: passwordHash,
                updatedAt: now,
            })
            .where(
                and(
                    eq(account.userId, administrator.id),
                    eq(account.providerId, "credential")
                )
            )
            .returning({
                id: account.id,
            });

        if (updatedCredentials.length !== 1) {
            throw new RecoveryError(
                "Unable to update Super Admin credentials."
            );
        }

        // Require password replacement at next login
        const [updatedAdministrator] = await tx
            .update(user)
            .set({
                mustChangePassword: true,
                updatedAt: now,
            })
            .where(
                and(
                    eq(user.id, administrator.id),
                    eq(user.role, "super_admin")
                )
            )
            .returning({
                id: user.id,
            });

        if (!updatedAdministrator) {
            throw new RecoveryError(
                "Unable to update Super Admin security settings."
            );
        }

        // Revoke all existing sessions
        const revokedSessions = await tx
            .delete(session)
            .where(
                eq(session.userId, administrator.id)
            )
            .returning({
                id: session.id,
            });

        return {
            revokedSessions: revokedSessions.length,
        };
    });

    return {
        temporaryPassword,
        revokedSessions: result.revokedSessions,
    };
};

// Run recovery command
const main = async () => {
    if (!stdin.isTTY || !stdout.isTTY) {
        throw new RecoveryError(
            "Recovery requires an interactive terminal."
        );
    }

    const args = process.argv.slice(2);

    if (
        args.length > 1 ||
        (args.length === 1 && args[0] !== "--apply")
    ) {
        throw new RecoveryError(
            "Invalid arguments. Use admin:recover or admin:recover -- --apply."
        );
    }

    const applyChanges = args.includes("--apply");

    const terminal = createInterface({
        input: stdin,
        output: stdout,
    });

    try {
        console.log("\nBUGATTI CMS");
        console.log("Super Admin Password Recovery");
        console.log("--------------------------------");

        const databaseUrl = new URL(
            getRequiredEnv("DATABASE_URL")
        );

        console.log(`Database host: ${databaseUrl.hostname}`);

        console.log(
            `Mode: ${applyChanges ? "Password recovery" : "Verification only"}`
        );

        const email = (
            await terminal.question(
                "\nEnter Super Admin email: "
            )
        ).trim().toLowerCase();

        if (!email) {
            throw new RecoveryError(
                "Super Admin email is required."
            );
        }

        const administrator = await getSuperAdmin();

        if (administrator.email.toLowerCase() !== email) {
            throw new RecoveryError(
                "Super Admin email verification failed."
            );
        }

        await verifyCredentials(administrator.id);

        console.log("\nSuper Admin account verified.");
        console.log("Password credentials verified.");

        // Verification mode
        if (!applyChanges) {
            console.log("\nVerification completed successfully.");
            console.log("No database changes were made.\n");

            return;
        }

        // Confirm password recovery
        console.log("\nWARNING");
        console.log("Your existing password will be replaced.");
        console.log("All current sessions will be revoked.");
        console.log("You must set a new password after signing in.");

        const confirmation = await terminal.question(
            "\nType RECOVER to continue: "
        );

        if (confirmation.trim() !== "RECOVER") {
            console.log("\nRecovery cancelled.");
            console.log("No database changes were made.\n");

            return;
        }

        const result = await recoverSuperAdmin(
            administrator.id,
            administrator.email
        );

        console.log("\nSuper Admin password recovery completed.");
        console.log(`Sessions revoked: ${result.revokedSessions}`);

        console.log("\nTemporary password:");
        console.log(result.temporaryPassword);

        console.log("\nSave this temporary password securely.");
        console.log("Sign in and replace it immediately.");
        console.log("Clear your terminal after copying it.\n");
    } finally {
        terminal.close();
    }
};

// Handle recovery failures
main().catch((error: unknown) => {
    if (error instanceof RecoveryError) {
        console.error(`\n${error.message}\n`);
    } else {
        console.error(
            "\nSuper Admin recovery failed. Check your database configuration and account setup.\n"
        );
    }

    process.exitCode = 1;
});
