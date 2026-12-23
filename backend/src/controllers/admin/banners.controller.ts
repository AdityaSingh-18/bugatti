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
    deleteFeature,
    duplicateFeature,
    reorderFeatures,
    updateFeaturePublication,
    BannerServiceError,
} from "../../services/banners.service.js";

import {
    validateBanner,
    isValidBannerId,
} from "../../validators/banner.validator.js";

// Parse Feature Section ID
const parseFeatureId = (value: string): number | null => {
    if (!/^[1-9]\d*$/.test(value)) {
        return null;
    }

    const id = Number(value);

    return isValidBannerId(id) ? id : null;
};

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
    const featureId = parseFeatureId(request.params.id);

    if (featureId === null) {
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

// Publish or unpublish Feature Section
export const updateAdminFeaturePublication = async (
    request: FastifyRequest<{ Params: BannerParams }>,
    reply: FastifyReply
) => {
    const featureId = parseFeatureId(request.params.id);

    if (featureId === null) {
        return reply.code(400).send({
            success: false,
            message: "Invalid Feature Section ID.",
        });
    }

    const body = request.body;

    if (
        !body ||
        typeof body !== "object" ||
        Array.isArray(body) ||
        !("isPublished" in body) ||
        typeof body.isPublished !== "boolean"
    ) {
        return reply.code(400).send({
            success: false,
            message: "A valid publication status is required.",
        });
    }

    try {
        const feature = await updateFeaturePublication(
            featureId,
            body.isPublished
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

// Delete Feature Section
export const deleteAdminFeature = async (
    request: FastifyRequest<{ Params: BannerParams }>,
    reply: FastifyReply
) => {
    const featureId = parseFeatureId(request.params.id);

    if (featureId === null) {
        return reply.code(400).send({
            success: false,
            message: "Invalid Feature Section ID.",
        });
    }

    try {
        const result = await deleteFeature(featureId);

        return reply
            .header("Cache-Control", "private, no-store")
            .code(200)
            .send({
                success: true,
                data: result,
            });
    } catch (error) {
        return handleBannerError(error, request, reply);
    }
};

// Duplicate Feature Section
export const duplicateAdminFeature = async (
    request: FastifyRequest<{ Params: BannerParams }>,
    reply: FastifyReply
) => {
    const featureId = parseFeatureId(request.params.id);

    if (featureId === null) {
        return reply.code(400).send({
            success: false,
            message: "Invalid Feature Section ID.",
        });
    }

    try {
        const feature = await duplicateFeature(featureId);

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

// Reorder Feature Sections
export const reorderAdminFeatures = async (
    request: FastifyRequest,
    reply: FastifyReply
) => {
    const body = request.body;

    if (
        !body ||
        typeof body !== "object" ||
        Array.isArray(body) ||
        !("featureIds" in body) ||
        !("previousIds" in body)
    ) {
        return reply.code(400).send({
            success: false,
            message: "Feature order is required.",
        });
    }

    const { featureIds, previousIds } = body;

    if (
        !Array.isArray(featureIds) ||
        !Array.isArray(previousIds) ||
        featureIds.length === 0 ||
        featureIds.length > 3 ||
        featureIds.length !== previousIds.length ||
        !featureIds.every(isValidBannerId) ||
        !previousIds.every(isValidBannerId)
    ) {
        return reply.code(400).send({
            success: false,
            message: "Invalid Feature Section order.",
        });
    }

    const uniqueIds = new Set(featureIds);

    const originalIds = new Set(previousIds);

    if (
        uniqueIds.size !== featureIds.length ||
        originalIds.size !== previousIds.length
    ) {
        return reply.code(400).send({
            success: false,
            message: "Duplicate Feature Section IDs are not allowed.",
        });
    }

    if (!featureIds.every((id) => originalIds.has(id))) {
        return reply.code(400).send({
            success: false,
            message: "The feature collection does not match.",
        });
    }

    try {
        const features = await reorderFeatures(
            featureIds,
            previousIds
        );

        return reply
            .header("Cache-Control", "private, no-store")
            .code(200)
            .send({
                success: true,
                data: features,
                count: features.length,
            });
    } catch (error) {
        return handleBannerError(error, request, reply);
    }
};
