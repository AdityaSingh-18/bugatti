import type { FastifyPluginAsync } from "fastify";

import {
    getPublicHero,
    getPublicFeatures,
} from "../../controllers/public/banners.controller.js";

export const publicBannersRoutes: FastifyPluginAsync = async (app) => {
    // Hero Section
    app.get("/hero", getPublicHero);

    // Feature Sections
    app.get("/features", getPublicFeatures);
};
