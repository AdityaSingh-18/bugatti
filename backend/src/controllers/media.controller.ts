import type {
    FastifyRequest,
    FastifyReply,
} from "fastify";

import {
    getMediaById,
} from "../services/media.service.js";

type MediaParams = {
    id: string;
};

type MediaScope = "public" | "admin";

const allowedTypes = new Set([
    "image/avif",
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/svg+xml",
    "video/mp4",
    "video/webm",
]);

const serveMedia = async (
    request: FastifyRequest<{ Params: MediaParams }>,
    reply: FastifyReply,
    scope: MediaScope
) => {
    const { id } = request.params;

    const mediaId = Number(id);

    if (
        !/^[1-9]\d*$/.test(id) ||
        !Number.isSafeInteger(mediaId) ||
        mediaId > 2147483647
    ) {
        return reply.code(400).send({
            success: false,
            message: "Invalid media ID",
        });
    }

    const file = await getMediaById(mediaId, scope);

    if (!file || !allowedTypes.has(file.mimeType)) {
        return reply.code(404).send({
            success: false,
            message: "Media not found",
        });
    }

    const size = file.data.length;

    const etag = `"${file.fileHash}"`;

    reply.header(
        "Cache-Control",
        scope === "public"
            ? "public, max-age=300, must-revalidate"
            : "private, no-store"
    );

    reply.header("ETag", etag);

    reply.header("X-Content-Type-Options", "nosniff");

    // Restrict SVG document capabilities
    if (file.mimeType === "image/svg+xml") {
        reply.header(
            "Content-Security-Policy",
            "default-src 'none'; script-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; sandbox"
        );

        reply.header(
            "Content-Disposition",
            "inline"
        );

        if (
            scope === "public" &&
            request.headers["if-none-match"] === etag
        ) {
            return reply.code(304).send();
        }

        return reply
            .code(200)
            .type("image/svg+xml; charset=utf-8")
            .header("Content-Length", size)
            .send(file.data);
    }

    reply.header("Accept-Ranges", "bytes");

    if (
        scope === "public" &&
        request.headers["if-none-match"] === etag
    ) {
        return reply.code(304).send();
    }

    const range = request.headers.range;

    if (
        range &&
        request.method === "GET" &&
        (
            !request.headers["if-range"] ||
            request.headers["if-range"] === etag
        )
    ) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(range);

        if (match && (match[1] || match[2])) {
            let start: number;
            let end: number;

            if (!match[1]) {
                const suffixLength = Number(match[2]);

                start = Math.max(size - suffixLength, 0);
                end = size - 1;
            } else {
                start = Number(match[1]);

                end = match[2]
                    ? Math.min(Number(match[2]), size - 1)
                    : size - 1;
            }

            if (
                !Number.isSafeInteger(start) ||
                !Number.isSafeInteger(end) ||
                start >= size ||
                start > end
            ) {
                return reply
                    .code(416)
                    .header("Content-Range", `bytes */${size}`)
                    .send();
            }

            const chunk = file.data.subarray(start, end + 1);

            return reply
                .code(206)
                .type(file.mimeType)
                .header(
                    "Content-Range",
                    `bytes ${start}-${end}/${size}`
                )
                .header("Content-Length", chunk.length)
                .send(chunk);
        }
    }

    return reply
        .code(200)
        .type(file.mimeType)
        .header("Content-Length", size)
        .send(file.data);
};

export const getPublicMedia = async (
    request: FastifyRequest<{ Params: MediaParams }>,
    reply: FastifyReply
) => {
    return serveMedia(request, reply, "public");
};

export const getAdminMedia = async (
    request: FastifyRequest<{ Params: MediaParams }>,
    reply: FastifyReply
) => {
    return serveMedia(request, reply, "admin");
};
