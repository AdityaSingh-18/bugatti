import type {
    FastifyRequest,
    FastifyReply,
} from "fastify";

import {
    AccountServiceError,
    updateAccountProfile,
    changeAccountPassword,
} from "../services/account.service.js";

import {
    validateProfileInput,
    validatePasswordInput,
} from "../validators/account.validator.js";

// Handle account service errors
const handleAccountError = (
    error: unknown,
    reply: FastifyReply
) => {
    if (error instanceof AccountServiceError) {
        if (error.statusCode === 429) {
            reply.header("Retry-After", "60");
        }

        return reply.code(error.statusCode).send({
            success: false,
            message: error.message,
        });
    }

    throw error;
};

// Update authenticated account profile
export const updateProfile = async (
    request: FastifyRequest,
    reply: FastifyReply
) => {
    if (!request.accountUser) {
        return reply.code(401).send({
            success: false,
            message: "Authentication required.",
        });
    }

    const validation = validateProfileInput(
        request.body
    );

    if (!validation.success) {
        return reply.code(400).send({
            success: false,
            message: validation.message,
        });
    }

    try {
        const profile = await updateAccountProfile(
            request.accountUser,
            validation.data
        );

        return reply.code(200).send({
            success: true,
            data: profile,
            message: "Profile updated successfully.",
        });
    } catch (error) {
        return handleAccountError(error, reply);
    }
};

// Change authenticated account password
export const changePassword = async (
    request: FastifyRequest,
    reply: FastifyReply
) => {
    if (!request.accountUser) {
        return reply.code(401).send({
            success: false,
            message: "Authentication required.",
        });
    }

    const validation = validatePasswordInput(
        request.body
    );

    if (!validation.success) {
        return reply.code(400).send({
            success: false,
            message: validation.message,
        });
    }

    try {
        const result = await changeAccountPassword(
            request.accountUser,
            validation.data
        );

        return reply.code(200).send({
            success: true,
            data: result,
            message: "Password changed successfully. Please sign in again.",
        });
    } catch (error) {
        return handleAccountError(error, reply);
    }
};
