import type { FastifyPluginAsync } from "fastify";

import { requireSuperAdmin } from "../../middleware/auth.middleware.js";

import {
    getAdminAdministrators,
    createAdminAdministrator,
} from "../../controllers/admin/administrators.controller.js";

export const adminAdministratorsRoutes: FastifyPluginAsync = async (app) => {
    // Restrict administrator management to the Super Admin
    app.addHook(
        "onRequest",
        requireSuperAdmin
    );

    // Get administrators
    app.get("/", getAdminAdministrators);

    // Create administrator
    app.post("/", createAdminAdministrator);
};
