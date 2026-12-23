import type {
    FastifyReply,
    FastifyRequest,
} from "fastify";

import {
    getHero,
    getFeatures,
} from "../../services/banners.service.js";

// Get public Hero Section
export const getPublicHero = async (
    _request: FastifyRequest,
    reply: FastifyReply
) => {
    const hero = await getHero("public");

    return reply
        .header("Cache-Control", "no-cache")
        .code(200)
        .send({
            success: true,
            data: hero,
        });
};

// Get public Feature Sections
export const getPublicFeatures = async (
    _request: FastifyRequest,
    reply: FastifyReply
) => {
    const features = await getFeatures("public");

    return reply
        .header("Cache-Control", "no-cache")
        .code(200)
        .send({
            success: true,
            data: features,
            count: features.length,
        });
};
