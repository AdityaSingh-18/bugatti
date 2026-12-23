import type { FastifyPluginAsync } from "fastify";

import {
    getPublicMedia,
    getAdminMedia,
} from "../controllers/media.controller.ts";

import {
    MAX_MEDIA_SIZE,
    uploadAdminMedia,
} from "../controllers/admin/mediaUpload.controller.ts";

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
    app.addContentTypeParser(
        "application/octet-stream",
        {
            parseAs: "buffer",
            bodyLimit: MAX_MEDIA_SIZE,
        },
        (_request, body, done) => {
            done(null, body);
        }
    );

    app.get<{ Params: MediaParams }>(
        "/:id",
        getAdminMedia
    );

    app.post<{ Body: Buffer }>(
        "/",
        {
            bodyLimit: MAX_MEDIA_SIZE,
            errorHandler: (error, request, reply) => {
                if (error.statusCode === 413) {
                    return reply.code(413).send({
                        success: false,
                        message: "File size cannot exceed 4 MiB.",
                    });
                }

                if (error.statusCode === 415) {
                    return reply.code(415).send({
                        success: false,
                        message: "Unsupported upload content type.",
                    });
                }

                request.log.error(
                    {
                        errorCode: error.code,
                    },
                    "Media upload failed"
                );

                return reply.code(500).send({
                    success: false,
                    message: "Unable to upload media.",
                });
            },
        },
        uploadAdminMedia
    );
};
