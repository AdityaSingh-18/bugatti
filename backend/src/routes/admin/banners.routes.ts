import type { FastifyPluginAsync } from "fastify";

import {
    getAdminHero,
    getAdminFeatures,
    saveAdminHero,
    createAdminFeature,
    updateAdminFeature,
    deleteAdminFeature,
    duplicateAdminFeature,
    reorderAdminFeatures,
    updateAdminFeaturePublication,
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

    // Reorder features
    app.patch("/features/reorder", reorderAdminFeatures);

    // Update feature
    app.patch<{ Params: BannerParams }>(
        "/features/:id",
        updateAdminFeature
    );

    // Publish or unpublish feature
    app.patch<{ Params: BannerParams }>(
        "/features/:id/publish",
        updateAdminFeaturePublication
    );

    // Duplicate feature
    app.post<{ Params: BannerParams }>(
        "/features/:id/duplicate",
        duplicateAdminFeature
    );

    // Delete feature
    app.delete<{ Params: BannerParams }>(
        "/features/:id",
        deleteAdminFeature
    );
};
