import type {
    FastifyReply,
    FastifyRequest,
} from "fastify";

import {
    getHero,
    getFeatures,
} from "../../services/banners.service.js";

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
