import type { FastifyPluginAsync } from "fastify";

import {
    getPublicLivePosts,
    type PublicLivePostsQuery,
} from "../../controllers/public/livePosts.controller.js";

export const publicLivePostsRoutes: FastifyPluginAsync = async (app) => {
    // Get published Live Posts
    app.get<{
        Querystring: PublicLivePostsQuery;
    }>("/", getPublicLivePosts);
};
