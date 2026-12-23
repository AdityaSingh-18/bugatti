import type {
    FastifyRequest,
    FastifyReply,
} from "fastify";

import {
    getBrandStories,
} from "../../services/brandStories.service.js";

// Get published Brand Stories
export const getPublicBrandStories = async (
    _request: FastifyRequest,
    reply: FastifyReply
) => {
    const stories = await getBrandStories("public");

    return reply.code(200).send({
        success: true,
        data: stories,
        count: stories.length,
    });
};
