import type { FastifyPluginAsync } from "fastify";

import {
    getAdminLivePosts,
    createAdminLivePost,
    updateAdminLivePost,
} from "../../controllers/admin/livePosts.controller.js";

type LivePostParams = {
    id: string;
};

export const adminLivePostsRoutes: FastifyPluginAsync = async (app) => {
    // Get all Live Posts
    app.get("/", getAdminLivePosts);

    // Create Live Post
    app.post("/", createAdminLivePost);

    // Update Live Post
    app.patch<{
        Params: LivePostParams;
    }>("/:id", updateAdminLivePost);
};
