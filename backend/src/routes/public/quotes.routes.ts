import type { FastifyPluginAsync } from "fastify";

import { getPublicQuotes } from "../../controllers/public/quotes.controller.js";

export const publicQuotesRoutes: FastifyPluginAsync = async (app) => {
    // Get homepage quotes
    app.get("/", getPublicQuotes);
};
