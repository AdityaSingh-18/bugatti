import Fastify from "fastify";

import { authRoutes } from "./routes/auth.routes.js";
import { adminAdministratorsRoutes } from "./routes/admin/administrators.routes.js";

import { publicBannersRoutes } from "./routes/public/banners.routes.js";
import { adminBannersRoutes } from "./routes/admin/banners.routes.js";

import { publicBrandStoriesRoutes } from "./routes/public/brandStories.routes.js";
import { adminBrandStoriesRoutes } from "./routes/admin/brandStories.routes.js";

import { publicQuotesRoutes } from "./routes/public/quotes.routes.js";
import { adminQuotesRoutes } from "./routes/admin/quotes.routes.js";

import { publicCarsRoutes } from "./routes/public/cars.routes.ts";
import { adminCarsRoutes } from "./routes/admin/cars.routes.ts";

import { publicLivePostsRoutes } from "./routes/public/livePosts.routes.js";
import { adminLivePostsRoutes } from "./routes/admin/livePosts.routes.js";

import { accountRoutes } from "./routes/account.routes.js";

import { publicMediaRoutes, adminMediaRoutes } from "./routes/media.routes.ts";

import { requireAdminAccess } from "./middleware/auth.middleware.js";

export const buildApp = () => {
    const app = Fastify({
        logger: {
            level: "info",
            redact: [
                "req.headers.authorization",
                "req.headers.cookie",
                "res.headers['set-cookie']",
                "req.body.password",
                "req.body.currentPassword",
                "req.body.newPassword",
            ],
        },
    });

    // Health Check
    app.get("/api/health", async (_request, reply) => {
        return reply.code(200).send({
            success: true,
            message: "Bugatti CMS backend is running",
        });
    });

    // Authentication routes
    app.register(authRoutes, {
        prefix: "/api/auth",
    });

    // Public Routes
    app.register(publicBannersRoutes, {
        prefix: "/api/public",
    });

    app.register(publicBrandStoriesRoutes, {
        prefix: "/api/public/brand-stories",
    });

    app.register(publicQuotesRoutes, {
        prefix: "/api/public/quotes",
    });

    app.register(publicCarsRoutes, {
        prefix: "/api/public/cars",
    });

    app.register(publicLivePostsRoutes, {
        prefix: "/api/public/posts",
    });

    app.register(publicMediaRoutes, {
        prefix: "/api/media",
    });

    // Protected Account Routes
    app.register(accountRoutes, {
        prefix: "/api/account",
    });

    // Protected Admin Routes
    app.register(async (admin) => {
        // Initialize authenticated user
        admin.decorateRequest("authUser", null);

        // Protect all admin endpoints
        admin.addHook(
            "onRequest",
            requireAdminAccess
        );

        // Administrator management
        admin.register(adminAdministratorsRoutes, {
            prefix: "/administrators",
        });

        // Hero and Feature Sections
        admin.register(adminBannersRoutes);

        // Brand Stories
        admin.register(adminBrandStoriesRoutes, {
            prefix: "/brand-stories",
        });

        // Quotes
        admin.register(adminQuotesRoutes, {
            prefix: "/quotes",
        });

        // Cars
        admin.register(adminCarsRoutes, {
            prefix: "/cars",
        });

        // Live Posts
        admin.register(adminLivePostsRoutes, {
            prefix: "/posts",
        });

        // Media
        admin.register(adminMediaRoutes, {
            prefix: "/media",
        });
    }, {
        prefix: "/api/admin",
    });

    // Not Found Handler
    app.setNotFoundHandler((_request, reply) => {
        return reply.code(404).send({
            success: false,
            message: "API endpoint not found",
        });
    });

    // Global Error Handler
    app.setErrorHandler((error, request, reply) => {
        const statusCode =
            error instanceof Error &&
            "statusCode" in error &&
            typeof error.statusCode === "number" &&
            Number.isInteger(error.statusCode) &&
            error.statusCode >= 400 &&
            error.statusCode < 500
                ? error.statusCode
                : 500;

        // Log unexpected errors without sensitive request data
        if (statusCode === 500) {
            request.log.error({
                method: request.method,
                route: request.routeOptions.url,
                statusCode,
                errorName: error instanceof Error
                    ? error.name
                    : "UnknownError",
            }, "Internal request failure");
        }

        return reply.code(statusCode).send({
            success: false,
            message: statusCode === 500
                ? "Internal server error"
                : "Invalid request",
        });
    });

    return app;
};
