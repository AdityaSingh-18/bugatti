import type {
    FastifyRequest,
    FastifyReply,
} from "fastify";

import {
    AdministratorServiceError,
    createAdministrator,
    deleteAdministrator,
    getAdministrators,
    resetAdministratorPassword,
    revokeAdministratorSessions,
    updateAdministratorStatus,
} from "../../services/administrators.service.js";

import {
    isEmptyAdministratorBody,
    parseAdministratorId,
    validateAdministratorInput,
    validateAdministratorStatus,
} from "../../validators/administrator.validator.js";

type AdministratorParams = {
    id: string;
};

type AdministratorRequest = FastifyRequest<{
    Params: AdministratorParams;
}>;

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

// Suspend or reactivate administrator
export const updateAdminAdministratorStatus = async (
    request: AdministratorRequest,
    reply: FastifyReply
) => {
    const id = parseAdministratorId(request.params.id);

    if (!id) {
        return reply.code(400).send({
            success: false,
            message: "Invalid administrator ID.",
        });
    }

    const validation = validateAdministratorStatus(
        request.body
    );

    if (!validation.success) {
        return reply.code(400).send({
            success: false,
            message: validation.message,
        });
    }

    try {
        const { isActive } = validation.data;

        const result = await updateAdministratorStatus(
            id,
            isActive
        );

        return reply.code(200).send({
            success: true,
            data: result,
            message: isActive
                ? "Administrator reactivated successfully."
                : "Administrator suspended successfully.",
        });
    } catch (error) {
        return handleAdministratorError(error, reply);
    }
};

// Reset administrator password
export const resetAdminAdministratorPassword = async (
    request: AdministratorRequest,
    reply: FastifyReply
) => {
    const id = parseAdministratorId(request.params.id);

    if (!id) {
        return reply.code(400).send({
            success: false,
            message: "Invalid administrator ID.",
        });
    }

    if (!isEmptyAdministratorBody(request.body)) {
        return reply.code(400).send({
            success: false,
            message: "Unexpected password reset fields.",
        });
    }

    try {
        const result = await resetAdministratorPassword(
            id
        );

        return reply
            .code(200)
            .header("Cache-Control", "private, no-store")
            .send({
                success: true,
                data: result,
                message: "Temporary password generated successfully.",
            });
    } catch (error) {
        return handleAdministratorError(error, reply);
    }
};

// Revoke administrator sessions
export const revokeAdminAdministratorSessions = async (
    request: AdministratorRequest,
    reply: FastifyReply
) => {
    const id = parseAdministratorId(request.params.id);

    if (!id) {
        return reply.code(400).send({
            success: false,
            message: "Invalid administrator ID.",
        });
    }

    if (!isEmptyAdministratorBody(request.body)) {
        return reply.code(400).send({
            success: false,
            message: "Unexpected session revocation fields.",
        });
    }

    try {
        const result = await revokeAdministratorSessions(
            id
        );

        return reply.code(200).send({
            success: true,
            data: result,
            message: "Administrator sessions revoked successfully.",
        });
    } catch (error) {
        return handleAdministratorError(error, reply);
    }
};

// Delete administrator
export const deleteAdminAdministrator = async (
    request: AdministratorRequest,
    reply: FastifyReply
) => {
    const id = parseAdministratorId(request.params.id);

    if (!id) {
        return reply.code(400).send({
            success: false,
            message: "Invalid administrator ID.",
        });
    }

    if (!isEmptyAdministratorBody(request.body)) {
        return reply.code(400).send({
            success: false,
            message: "Unexpected administrator deletion fields.",
        });
    }

    try {
        const result = await deleteAdministrator(id);

        return reply.code(200).send({
            success: true,
            data: result,
            message: "Administrator deleted successfully.",
        });
    } catch (error) {
        return handleAdministratorError(error, reply);
    }
};
