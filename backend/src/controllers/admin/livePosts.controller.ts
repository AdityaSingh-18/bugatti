import type {
    FastifyRequest,
    FastifyReply,
} from "fastify";

import {
    getAdminLivePostList,
    createLivePost,
    updateLivePost,
    deleteLivePost,
    duplicateLivePost,
    updateLivePostPublication,
    reorderLivePosts,
} from "../../services/livePosts.service.js";

import {
    LivePostError,
    parseLivePostId,
    parseCreateLivePost,
    parseUpdateLivePost,
    parseLivePostPublication,
    parseLivePostOrder,
} from "../../validators/livePost.validator.js";

type LivePostParams = {
    id: string;
};

// Handle Live Post operation errors
const handleLivePostError = (
    error: unknown,
    request: FastifyRequest,
    reply: FastifyReply
) => {
    if (error instanceof LivePostError) {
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

    if (code === "23503") {
        return reply.code(409).send({
            success: false,
            message: "The selected media is no longer available.",
        });
    }

    if (code === "23505") {
        return reply.code(409).send({
            success: false,
            message: "The post collection changed. Refresh and try again.",
        });
    }

    request.log.error(
        { err: error },
        "Live Post operation failed"
    );

    return reply.code(500).send({
        success: false,
        message: "Unable to complete the Live Post operation.",
    });
};

// Get all Live Posts
export const getAdminLivePosts = async (
    _request: FastifyRequest,
    reply: FastifyReply
) => {
    const posts = await getAdminLivePostList();

    return reply
        .code(200)
        .header("Cache-Control", "private, no-store")
        .send({
            success: true,
            data: posts,
            count: posts.length,
        });
};

// Create Live Post
export const createAdminLivePost = async (
    request: FastifyRequest,
    reply: FastifyReply
) => {
    try {
        const input = parseCreateLivePost(
            request.body
        );

        const post = await createLivePost(input);

        return reply
            .code(201)
            .header("Cache-Control", "private, no-store")
            .send({
                success: true,
                data: post,
            });
    } catch (error) {
        return handleLivePostError(
            error,
            request,
            reply
        );
    }
};

// Update Live Post
export const updateAdminLivePost = async (
    request: FastifyRequest<{
        Params: LivePostParams;
    }>,
    reply: FastifyReply
) => {
    try {
        const id = parseLivePostId(
            request.params.id
        );

        const input = parseUpdateLivePost(
            request.body
        );

        const post = await updateLivePost(
            id,
            input
        );

        return reply
            .code(200)
            .header("Cache-Control", "private, no-store")
            .send({
                success: true,
                data: post,
            });
    } catch (error) {
        return handleLivePostError(
            error,
            request,
            reply
        );
    }
};

// Delete Live Post
export const deleteAdminLivePost = async (
    request: FastifyRequest<{
        Params: LivePostParams;
    }>,
    reply: FastifyReply
) => {
    try {
        const id = parseLivePostId(
            request.params.id
        );

        const posts = await deleteLivePost(id);

        return reply
            .code(200)
            .header("Cache-Control", "private, no-store")
            .send({
                success: true,
                data: posts,
                count: posts.length,
            });
    } catch (error) {
        return handleLivePostError(
            error,
            request,
            reply
        );
    }
};

// Duplicate Live Post
export const duplicateAdminLivePost = async (
    request: FastifyRequest<{
        Params: LivePostParams;
    }>,
    reply: FastifyReply
) => {
    try {
        const id = parseLivePostId(
            request.params.id
        );

        const posts = await duplicateLivePost(id);

        return reply
            .code(201)
            .header("Cache-Control", "private, no-store")
            .send({
                success: true,
                data: posts,
                count: posts.length,
            });
    } catch (error) {
        return handleLivePostError(
            error,
            request,
            reply
        );
    }
};

// Update Live Post publication status
export const updateAdminLivePostPublication = async (
    request: FastifyRequest<{
        Params: LivePostParams;
    }>,
    reply: FastifyReply
) => {
    try {
        const id = parseLivePostId(
            request.params.id
        );

        const isPublished = parseLivePostPublication(
            request.body
        );

        const posts = await updateLivePostPublication(
            id,
            isPublished
        );

        return reply
            .code(200)
            .header("Cache-Control", "private, no-store")
            .send({
                success: true,
                data: posts,
                count: posts.length,
            });
    } catch (error) {
        return handleLivePostError(
            error,
            request,
            reply
        );
    }
};

// Reorder published Live Posts
export const reorderAdminLivePosts = async (
    request: FastifyRequest,
    reply: FastifyReply
) => {
    try {
        const {
            postIds,
            previousIds,
        } = parseLivePostOrder(
            request.body
        );

        const posts = await reorderLivePosts(
            postIds,
            previousIds
        );

        return reply
            .code(200)
            .header("Cache-Control", "private, no-store")
            .send({
                success: true,
                data: posts,
                count: posts.length,
            });
    } catch (error) {
        return handleLivePostError(
            error,
            request,
            reply
        );
    }
};
