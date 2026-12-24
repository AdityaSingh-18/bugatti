import type { FastifyPluginAsync } from "fastify";

import { getAdminLivePosts } from "../../controllers/admin/livePosts.controller.js";

export const adminLivePostsRoutes: FastifyPluginAsync = async (app) => {
    // Get all Live Posts
    app.get("/", getAdminLivePosts);
};
