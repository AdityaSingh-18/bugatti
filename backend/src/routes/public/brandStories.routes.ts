import type { FastifyPluginAsync } from "fastify";

import {
    getPublicBrandStories,
} from "../../controllers/public/brandStories.controller.js";

export const publicBrandStoriesRoutes: FastifyPluginAsync = async (app) => {
    // Get published Brand Stories
    app.get("/", getPublicBrandStories);
};
