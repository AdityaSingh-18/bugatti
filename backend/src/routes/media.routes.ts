import type { FastifyPluginAsync } from "fastify";

import {
    getPublicMedia,
    getAdminMedia,
} from "../controllers/media.controller.ts";

type MediaParams = {
    id: string;
};

export const publicMediaRoutes: FastifyPluginAsync = async (app) => {
    app.get<{ Params: MediaParams }>(
        "/:id",
        getPublicMedia
    );
};

export const adminMediaRoutes: FastifyPluginAsync = async (app) => {
    app.get<{ Params: MediaParams }>(
        "/:id",
        getAdminMedia
    );
};
