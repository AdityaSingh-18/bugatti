import type {
    FastifyRequest,
    FastifyReply,
} from "fastify";

import { getPublicLivePostList } from "../../services/livePosts.service.js";

export type PublicLivePostsQuery = {
    offset?: string;
};

// Get published posts
export const getPublicLivePosts = async (
    request: FastifyRequest<{
        Querystring: PublicLivePostsQuery;
    }>,
    reply: FastifyReply
) => {
    const rawOffset = request.query.offset ?? "0";

    if (
        typeof rawOffset !== "string" ||
        !/^(0|[1-9]\d*)$/.test(rawOffset)
    ) {
        return reply.code(400).send({
            success: false,
            message: "Invalid post offset.",
        });
    }

    const offset = Number(rawOffset);
    if (
        !Number.isSafeInteger(offset) ||
        offset > 2147483647
    ) {
        return reply.code(400).send({
            success: false,
            message: "Invalid post offset.",
        });
    }

    const {
        items,
        hasMore,
        nextOffset,
    } = await getPublicLivePostList(offset);

    return reply.code(200).send({
        success: true,
        data: items,
        count: items.length,
        pagination: {
            hasMore,
            nextOffset,
        },
    });
};
