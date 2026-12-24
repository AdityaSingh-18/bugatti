import type { FastifyPluginAsync } from "fastify";

import {
    getAdminQuotes,
    createAdminQuotes,
    updateAdminQuote,
    deleteAdminQuote,
    reorderAdminQuotes,
} from "../../controllers/admin/quotes.controller.js";

type QuoteParams = {
    id: string;
};

export const adminQuotesRoutes: FastifyPluginAsync = async (app) => {
    // Get all quotes
    app.get("/", getAdminQuotes);

    // Create quotes
    app.post("/", createAdminQuotes);

    // Reorder quotes
    app.patch("/reorder", reorderAdminQuotes);

    // Edit quote
    app.patch<{ Params: QuoteParams }>(
        "/:id",
        updateAdminQuote
    );

    // Delete quote
    app.delete<{ Params: QuoteParams }>(
        "/:id",
        deleteAdminQuote
    );
};
