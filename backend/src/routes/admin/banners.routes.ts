import type { FastifyPluginAsync } from "fastify";

import {
    getAdminHero,
    getAdminFeatures,
} from "../../controllers/admin/banners.controller.js";

export const adminBannersRoutes: FastifyPluginAsync = async (app) => {
    // Hero Section
    app.get("/hero", getAdminHero);

    // Feature Sections
    app.get("/features", getAdminFeatures);
};
