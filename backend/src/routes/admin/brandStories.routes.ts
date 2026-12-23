import type { FastifyPluginAsync } from "fastify";

import {
    getAdminBrandStories,
    createAdminBrandStory,
    updateAdminBrandStory,
    deleteAdminBrandStory,
    duplicateAdminBrandStory,
    updateAdminBrandStoryPublication,
    reorderAdminBrandStories,
} from "../../controllers/admin/brandStories.controller.js";

type BrandStoryParams = {
    id: string;
};

export const adminBrandStoriesRoutes: FastifyPluginAsync = async (app) => {
    // Get all Brand Stories
    app.get("/", getAdminBrandStories);

    // Create Brand Story
    app.post("/", createAdminBrandStory);

    // Reorder published Brand Stories
    app.patch("/reorder", reorderAdminBrandStories);

    // Update Brand Story
    app.patch<{ Params: BrandStoryParams }>(
        "/:id",
        updateAdminBrandStory
    );

    // Publish or unpublish Brand Story
    app.patch<{ Params: BrandStoryParams }>(
        "/:id/publish",
        updateAdminBrandStoryPublication
    );

    // Duplicate Brand Story
    app.post<{ Params: BrandStoryParams }>(
        "/:id/duplicate",
        duplicateAdminBrandStory
    );

    // Delete Brand Story
    app.delete<{ Params: BrandStoryParams }>(
        "/:id",
        deleteAdminBrandStory
    );
};
