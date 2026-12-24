import type { FastifyPluginAsync } from "fastify";

import {
    getAdminLivePosts,
    createAdminLivePost,
    updateAdminLivePost,
    deleteAdminLivePost,
    duplicateAdminLivePost,
    updateAdminLivePostPublication,
    reorderAdminLivePosts,
} from "../../controllers/admin/livePosts.controller.js";

type LivePostParams = {
    id: string;
};

export const adminLivePostsRoutes: FastifyPluginAsync = async (app) => {
    // Get all Live Posts
    app.get("/", getAdminLivePosts);

    // Create Live Post
    app.post("/", createAdminLivePost);

    // Reorder published Live Posts
    app.patch("/reorder", reorderAdminLivePosts);

    // Update Live Post
    app.patch<{
        Params: LivePostParams;
    }>("/:id", updateAdminLivePost);

    // Delete Live Post
    app.delete<{
        Params: LivePostParams;
    }>("/:id", deleteAdminLivePost);

    // Duplicate Live Post
    app.post<{
        Params: LivePostParams;
    }>("/:id/duplicate", duplicateAdminLivePost);

    // Update Live Post publication status
    app.patch<{
        Params: LivePostParams;
    }>("/:id/publish", updateAdminLivePostPublication);
};
