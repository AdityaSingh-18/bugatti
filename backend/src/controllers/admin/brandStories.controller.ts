import type {
    FastifyRequest,
    FastifyReply,
} from "fastify";

import {
    getBrandStories,
    createBrandStory,
    updateBrandStory,
    deleteBrandStory,
    duplicateBrandStory,
    setStoryPublished,
    reorderBrandStories,
    BrandStoryServiceError,
} from "../../services/brandStories.service.js";

import {
    validateBrandStory,
    isValidBrandStoryId,
} from "../../validators/brandStory.validator.js";

type BrandStoryParams = {
    id: string;
};

// Parse Brand Story ID
const parseBrandStoryId = (
    value: string
): number | null => {
    if (!/^[1-9]\d*$/.test(value)) {
        return null;
    }

    const id = Number(value);

    return isValidBrandStoryId(id) ? id : null;
};

// Handle Brand Story operation errors
const handleBrandStoryError = (
    error: unknown,
    request: FastifyRequest,
    reply: FastifyReply
) => {
    if (error instanceof BrandStoryServiceError) {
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
            message: "This display position is already occupied. Refresh and try again.",
        });
    }

    if (code === "23503") {
        return reply.code(409).send({
            success: false,
            message: "The selected image is no longer available.",
        });
    }

    request.log.error(
        { err: error },
        "Brand Story operation failed"
    );

    return reply.code(500).send({
        success: false,
        message: "Unable to complete the Brand Story operation.",
    });
};

// Get all Brand Stories
export const getAdminBrandStories = async (
    _request: FastifyRequest,
    reply: FastifyReply
) => {
    const stories = await getBrandStories("admin");

    return reply
        .code(200)
        .header("Cache-Control", "private, no-store")
        .send({
            success: true,
            data: stories,
            count: stories.length,
        });
};

// Create Brand Story
export const createAdminBrandStory = async (
    request: FastifyRequest,
    reply: FastifyReply
) => {
    const validation = validateBrandStory(request.body);

    if (!validation.valid) {
        return reply.code(400).send({
            success: false,
            message: validation.message,
        });
    }

    try {
        const story = await createBrandStory(validation.data);

        return reply
            .code(201)
            .header("Cache-Control", "private, no-store")
            .send({
                success: true,
                data: story,
            });
    } catch (error) {
        return handleBrandStoryError(
            error,
            request,
            reply
        );
    }
};

// Update Brand Story
export const updateAdminBrandStory = async (
    request: FastifyRequest<{
        Params: BrandStoryParams;
    }>,
    reply: FastifyReply
) => {
    const id = parseBrandStoryId(request.params.id);

    if (id === null) {
        return reply.code(400).send({
            success: false,
            message: "Invalid Brand Story ID.",
        });
    }

    const validation = validateBrandStory(request.body);

    if (!validation.valid) {
        return reply.code(400).send({
            success: false,
            message: validation.message,
        });
    }

    try {
        const story = await updateBrandStory(
            id,
            validation.data
        );

        return reply
            .code(200)
            .header("Cache-Control", "private, no-store")
            .send({
                success: true,
                data: story,
            });
    } catch (error) {
        return handleBrandStoryError(
            error,
            request,
            reply
        );
    }
};

// Publish or unpublish Brand Story
export const updateAdminBrandStoryPublication = async (
    request: FastifyRequest<{
        Params: BrandStoryParams;
    }>,
    reply: FastifyReply
) => {
    const id = parseBrandStoryId(request.params.id);

    if (id === null) {
        return reply.code(400).send({
            success: false,
            message: "Invalid Brand Story ID.",
        });
    }

    const body = request.body;

    if (
        !body ||
        typeof body !== "object" ||
        Array.isArray(body) ||
        !("isPublished" in body) ||
        typeof body.isPublished !== "boolean" ||
        Object.keys(body).length !== 1
    ) {
        return reply.code(400).send({
            success: false,
            message: "A valid publication status is required.",
        });
    }

    try {
        const result = await setStoryPublished(
            id,
            body.isPublished
        );

        return reply
            .code(200)
            .header("Cache-Control", "private, no-store")
            .send({
                success: true,
                data: result,
            });
    } catch (error) {
        return handleBrandStoryError(
            error,
            request,
            reply
        );
    }
};

// Delete Brand Story
export const deleteAdminBrandStory = async (
    request: FastifyRequest<{
        Params: BrandStoryParams;
    }>,
    reply: FastifyReply
) => {
    const id = parseBrandStoryId(request.params.id);

    if (id === null) {
        return reply.code(400).send({
            success: false,
            message: "Invalid Brand Story ID.",
        });
    }

    try {
        const result = await deleteBrandStory(id);

        return reply
            .code(200)
            .header("Cache-Control", "private, no-store")
            .send({
                success: true,
                data: result,
            });
    } catch (error) {
        return handleBrandStoryError(
            error,
            request,
            reply
        );
    }
};

// Duplicate Brand Story
export const duplicateAdminBrandStory = async (
    request: FastifyRequest<{
        Params: BrandStoryParams;
    }>,
    reply: FastifyReply
) => {
    const id = parseBrandStoryId(request.params.id);

    if (id === null) {
        return reply.code(400).send({
            success: false,
            message: "Invalid Brand Story ID.",
        });
    }

    try {
        const story = await duplicateBrandStory(id);

        return reply
            .code(201)
            .header("Cache-Control", "private, no-store")
            .send({
                success: true,
                data: story,
            });
    } catch (error) {
        return handleBrandStoryError(
            error,
            request,
            reply
        );
    }
};

// Reorder published Brand Stories
export const reorderAdminBrandStories = async (
    request: FastifyRequest,
    reply: FastifyReply
) => {
    const body = request.body;

    if (
        !body ||
        typeof body !== "object" ||
        Array.isArray(body) ||
        !("storyIds" in body) ||
        !("previousIds" in body) ||
        Object.keys(body).length !== 2
    ) {
        return reply.code(400).send({
            success: false,
            message: "Invalid reorder request.",
        });
    }

    const { storyIds, previousIds } = body;

    if (
        !Array.isArray(storyIds) ||
        !Array.isArray(previousIds) ||
        storyIds.length === 0 ||
        storyIds.length > 3 ||
        storyIds.length !== previousIds.length ||
        !storyIds.every(isValidBrandStoryId) ||
        !previousIds.every(isValidBrandStoryId)
    ) {
        return reply.code(400).send({
            success: false,
            message: "Invalid Brand Story order.",
        });
    }

    const uniqueIds = new Set(storyIds);
    const originalIds = new Set(previousIds);

    if (
        uniqueIds.size !== storyIds.length ||
        originalIds.size !== previousIds.length
    ) {
        return reply.code(400).send({
            success: false,
            message: "Duplicate Brand Story IDs are not allowed.",
        });
    }

    if (
        !storyIds.every((id) => originalIds.has(id))
    ) {
        return reply.code(400).send({
            success: false,
            message: "Both orders must contain the same Brand Stories.",
        });
    }

    try {
        const result = await reorderBrandStories(
            storyIds,
            previousIds
        );

        return reply
            .code(200)
            .header("Cache-Control", "private, no-store")
            .send({
                success: true,
                data: result,
            });
    } catch (error) {
        return handleBrandStoryError(
            error,
            request,
            reply
        );
    }
};
