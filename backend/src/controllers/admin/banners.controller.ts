import type {
    FastifyReply,
    FastifyRequest,
} from "fastify";

import {
    getHero,
    getFeatures,
    saveHero,
    createFeature,
    updateFeature,
    BannerServiceError,
} from "../../services/banners.service.js";

import {
    validateBanner,
    isValidBannerId,
} from "../../validators/banner.validator.js";

type BannerParams = {
    id: string;
};

// Handle banner operation errors
const handleBannerError = (
    error: unknown,
    request: FastifyRequest,
    reply: FastifyReply
) => {
    if (error instanceof BannerServiceError) {
        return reply.code(error.statusCode).send({
            success: false,
            message: error.message,
        });
    }

    const databaseError = error as {
        code?: string;
        cause?: {
            code?: string;
        };
    } | null;

    const code =
        databaseError?.cause?.code ??
        databaseError?.code;

    if (code === "23505") {
        return reply.code(409).send({
            success: false,
            message:
                "This banner position is already occupied. Refresh and try again.",
        });
    }

    if (code === "23503") {
        return reply.code(400).send({
            success: false,
            message: "One or more media files are invalid.",
        });
    }

    if (code === "23514") {
        return reply.code(400).send({
            success: false,
            message: "Invalid banner configuration.",
        });
    }

    request.log.error(
        {
            errorCode: code,
            errorName: error instanceof Error
                ? error.name
                : "UnknownError",
        },
        "Banner operation failed"
    );

    return reply.code(500).send({
        success: false,
        message: "Unable to complete this operation. Please try again.",
    });
};

// Check whether the request includes a button URL
const hasButtonUrl = (body: unknown): boolean => {
    return (
        body !== null &&
        typeof body === "object" &&
        Object.hasOwn(body, "buttonUrl")
    );
};

// Get admin Hero Section
export const getAdminHero = async (
    _request: FastifyRequest,
    reply: FastifyReply
) => {
    const hero = await getHero("admin");

    return reply
        .header("Cache-Control", "private, no-store")
        .code(200)
        .send({
            success: true,
            data: hero,
        });
};

// Get admin Feature Sections
export const getAdminFeatures = async (
    _request: FastifyRequest,
    reply: FastifyReply
) => {
    const features = await getFeatures("admin");

    return reply
        .header("Cache-Control", "private, no-store")
        .code(200)
        .send({
            success: true,
            data: features,
            count: features.length,
        });
};

// Create or update Hero Section
export const saveAdminHero = async (
    request: FastifyRequest,
    reply: FastifyReply
) => {
    const result = validateBanner(
        request.body,
        "update"
    );

    if (!result.success) {
        return reply.code(400).send({
            success: false,
            message: result.message,
        });
    }

    try {
        const savedHero = await saveHero(
            result.data,
            !hasButtonUrl(request.body)
        );

        return reply
            .header("Cache-Control", "private, no-store")
            .code(savedHero.created ? 201 : 200)
            .send({
                success: true,
                data: savedHero.banner,
            });
    } catch (error) {
        return handleBannerError(error, request, reply);
    }
};

// Create Feature Section
export const createAdminFeature = async (
    request: FastifyRequest,
    reply: FastifyReply
) => {
    const result = validateBanner(
        request.body,
        "create"
    );

    if (!result.success) {
        return reply.code(400).send({
            success: false,
            message: result.message,
        });
    }

    try {
        const feature = await createFeature(result.data);

        return reply
            .header("Cache-Control", "private, no-store")
            .code(201)
            .send({
                success: true,
                data: feature,
            });
    } catch (error) {
        return handleBannerError(error, request, reply);
    }
};

// Update Feature Section
export const updateAdminFeature = async (
    request: FastifyRequest<{ Params: BannerParams }>,
    reply: FastifyReply
) => {
    const { id } = request.params;

    const featureId = Number(id);

    if (
        !/^[1-9]\d*$/.test(id) ||
        !isValidBannerId(featureId)
    ) {
        return reply.code(400).send({
            success: false,
            message: "Invalid Feature Section ID.",
        });
    }

    const result = validateBanner(
        request.body,
        "update"
    );

    if (!result.success) {
        return reply.code(400).send({
            success: false,
            message: result.message,
        });
    }

    try {
        const feature = await updateFeature(
            featureId,
            result.data,
            !hasButtonUrl(request.body)
        );

        return reply
            .header("Cache-Control", "private, no-store")
            .code(200)
            .send({
                success: true,
                data: feature,
            });
    } catch (error) {
        return handleBannerError(error, request, reply);
    }
};
