import type {
    FastifyRequest,
    FastifyReply,
} from "fastify";

import {
    AdministratorServiceError,
    createAdministrator,
    getAdministrators,
} from "../../services/administrators.service.js";

import { validateAdministratorInput } from "../../validators/administrator.validator.js";

// Handle administrator service errors
const handleAdministratorError = (
    error: unknown,
    reply: FastifyReply
) => {
    if (error instanceof AdministratorServiceError) {
        return reply.code(error.statusCode).send({
            success: false,
            message: error.message,
        });
    }

    throw error;
};

// Get all administrators
export const getAdminAdministrators = async (
    _request: FastifyRequest,
    reply: FastifyReply
) => {
    const administrators = await getAdministrators();

    return reply
        .code(200)
        .header("Cache-Control", "private, no-store")
        .send({
            success: true,
            data: administrators,
            count: administrators.length,
        });
};

// Create administrator
export const createAdminAdministrator = async (
    request: FastifyRequest,
    reply: FastifyReply
) => {
    const validation = validateAdministratorInput(
        request.body
    );

    if (!validation.success) {
        return reply.code(400).send({
            success: false,
            message: validation.message,
        });
    }

    try {
        const result = await createAdministrator(
            validation.data
        );

        return reply
            .code(201)
            .header("Cache-Control", "private, no-store")
            .send({
                success: true,
                data: result,
                message: "Administrator created successfully.",
            });
    } catch (error) {
        return handleAdministratorError(error, reply);
    }
};
