import type { FastifyPluginAsync } from "fastify";

import {
    getAdminBrandStories,
} from "../../controllers/admin/brandStories.controller.js";

export const adminBrandStoriesRoutes: FastifyPluginAsync = async (app) => {
    // Get all Brand Stories
    app.get("/", getAdminBrandStories);
};
