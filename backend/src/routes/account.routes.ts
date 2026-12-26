import type { FastifyPluginAsync } from "fastify";

import {
    requireAccountAccess,
    requireCompletedPasswordSetup,
} from "../middleware/account.middleware.js";

import {
    updateProfile,
    changePassword,
} from "../controllers/account.controller.js";

export const accountRoutes: FastifyPluginAsync = async (app) => {
    // Initialize authenticated account
    app.decorateRequest("accountUser", null);

    // Protect all account endpoints
    app.addHook(
        "onRequest",
        requireAccountAccess
    );

    // Update account profile
    app.patch(
        "/profile",
        {
            bodyLimit: 4096,
            preHandler: requireCompletedPasswordSetup,
        },
        updateProfile
    );

    // Change current or temporary password
    app.post(
        "/change-password",
        {
            bodyLimit: 4096,
        },
        changePassword
    );
};
