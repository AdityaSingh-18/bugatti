import type { FastifyPluginAsync } from "fastify";

import { requireSuperAdmin } from "../../middleware/auth.middleware.js";

import {
    getAdminAdministrators,
    createAdminAdministrator,
    updateAdminAdministratorStatus,
    resetAdminAdministratorPassword,
    revokeAdminAdministratorSessions,
    deleteAdminAdministrator,
} from "../../controllers/admin/administrators.controller.js";

type AdministratorRoute = {
    Params: {
        id: string;
    };
};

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

    // Suspend or reactivate administrator
    app.patch<AdministratorRoute>(
        "/:id/status",
        updateAdminAdministratorStatus
    );

    // Reset administrator password
    app.post<AdministratorRoute>(
        "/:id/reset-password",
        resetAdminAdministratorPassword
    );

    // Revoke administrator sessions
    app.post<AdministratorRoute>(
        "/:id/revoke-sessions",
        revokeAdminAdministratorSessions
    );

    // Delete administrator
    app.delete<AdministratorRoute>(
        "/:id",
        deleteAdminAdministrator
    );
};
