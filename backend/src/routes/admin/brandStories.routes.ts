import type { FastifyPluginAsync } from "fastify";

import {
    getAdminBrandStories,
    createAdminBrandStory,
    updateAdminBrandStory,
} from "../../controllers/admin/brandStories.controller.js";

type BrandStoryParams = {
    id: string;
};

export const adminBrandStoriesRoutes: FastifyPluginAsync = async (app) => {
    // Get all Brand Stories
    app.get("/", getAdminBrandStories);

    // Create Brand Story
    app.post("/", createAdminBrandStory);

    // Update Brand Story
    app.patch<{ Params: BrandStoryParams }>(
        "/:id",
        updateAdminBrandStory
    );
};
