import type { FastifyPluginAsync } from "fastify";

import {
    getAdminHero,
    getAdminFeatures,
    saveAdminHero,
    createAdminFeature,
    updateAdminFeature,
} from "../../controllers/admin/banners.controller.js";

type BannerParams = {
    id: string;
};

export const adminBannersRoutes: FastifyPluginAsync = async (app) => {
    // Hero Section
    app.get("/hero", getAdminHero);

    app.put("/hero", saveAdminHero);

    // Feature Sections
    app.get("/features", getAdminFeatures);

    app.post("/features", createAdminFeature);

    app.patch<{ Params: BannerParams }>(
        "/features/:id",
        updateAdminFeature
    );
};
