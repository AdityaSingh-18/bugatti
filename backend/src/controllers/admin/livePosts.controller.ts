import type {
    FastifyRequest,
    FastifyReply,
} from "fastify";

import { getAdminLivePostList } from "../../services/livePosts.service.js";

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
