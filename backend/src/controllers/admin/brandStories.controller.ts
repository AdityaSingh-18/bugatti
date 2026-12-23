import type {
    FastifyRequest,
    FastifyReply,
} from "fastify";

import {
    getBrandStories,
} from "../../services/brandStories.service.js";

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
