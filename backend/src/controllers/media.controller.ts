import type {
    FastifyRequest,
    FastifyReply,
} from "fastify";

import {
    getMediaById,
    getMediaMetadata,
    getMediaContent,
    type MediaScope,
    type MediaRange,
} from "../services/media.service.js";

type MediaParams = {
    id: string;
};

const allowedTypes = new Set([
    "image/avif",
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/svg+xml",
    "video/mp4",
    "video/webm",
]);

// Check whether the browser already has the current file
const matchesETag = (
    header: string | undefined,
    etag: string
) => {
    if (!header) return false;

    return header.split(",").some((value) => {
        const tag = value.trim();

        return (
            tag === "*" ||
            tag === etag ||
            tag === `W/${etag}`
        );
    });
};

// Parse a single HTTP byte range
const parseMediaRange = (
    header: string,
    size: number
): MediaRange | null | undefined => {
    const match = /^bytes=(\d*)-(\d*)$/i.exec(
        header.trim()
    );

    // Ignore malformed or unsupported multiple ranges
    if (!match || (!match[1] && !match[2])) {
        return undefined;
    }

    let start: number;
    let end: number;

    if (!match[1]) {
        // Suffix range
        const suffixLength = Number(match[2]);

        if (
            !Number.isSafeInteger(suffixLength) ||
            suffixLength <= 0
        ) {
            return null;
        }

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
        return null;
    }

    return {
        start,
        end,
    };
};

// Handle unavailable media
const mediaNotFound = (
    reply: FastifyReply
) => {
    return reply
        .code(404)
        .header("Cache-Control", "no-store")
        .send({
            success: false,
            message: "Media not found",
        });
};

// Serve public and authenticated media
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

    const isPublic = scope === "public";
    const isHead = request.method === "HEAD";

    const rangeHeader = request.headers.range;
    const ifRange = request.headers["if-range"];
    const ifNoneMatch = request.headers["if-none-match"];

    // Avoid retrieving unnecessary binary content
    const metadataOnly =
        isHead ||
        Boolean(rangeHeader) ||
        (isPublic && Boolean(ifNoneMatch));

    const completeFile = metadataOnly
        ? null
        : await getMediaById(mediaId, scope);

    const file = metadataOnly
        ? await getMediaMetadata(mediaId, scope)
        : completeFile;

    if (!file || !allowedTypes.has(file.mimeType)) {
        return mediaNotFound(reply);
    }

    const size = file.fileSize;
    const etag = `"${file.fileHash}"`;

    const isSVG = file.mimeType === "image/svg+xml";

    const contentType = isSVG
        ? "image/svg+xml; charset=utf-8"
        : file.mimeType;

    // Configure caching and security headers
    reply.header(
        "Cache-Control",
        isPublic
            ? "public, max-age=300, must-revalidate"
            : "private, no-store"
    );

    reply.header("ETag", etag);

    reply.header("X-Content-Type-Options", "nosniff");

    // Restrict SVG document capabilities
    if (isSVG) {
        reply.header(
            "Content-Security-Policy",
            "default-src 'none'; script-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; sandbox"
        );

        reply.header("Content-Disposition", "inline");
    } else {
        reply.header("Accept-Ranges", "bytes");
    }

    // Return cached response without retrieving binary data
    if (
        isPublic &&
        matchesETag(ifNoneMatch, etag)
    ) {
        return reply.code(304).send();
    }

    // Return metadata without retrieving binary data
    if (isHead) {
        reply.type(contentType);
        reply.header("Content-Length", size);

        const headers = reply.getHeaders();

        reply.hijack();

        for (const [key, value] of Object.entries(headers)) {
            if (value !== undefined) {
                reply.raw.setHeader(key, value);
            }
        }

        reply.raw.statusCode = 200;
        reply.raw.end();

        return reply;
    }

    // Handle partial media requests
    if (
        !isSVG &&
        rangeHeader &&
        request.method === "GET" &&
        (!ifRange || ifRange === etag)
    ) {
        const range = parseMediaRange(
            rangeHeader,
            size
        );

        // Unsatisfiable byte range
        if (range === null) {
            return reply
                .code(416)
                .header("Content-Range", `bytes */${size}`)
                .send();
        }

        if (range) {
            const chunk = await getMediaContent(
                mediaId,
                scope,
                file.fileHash,
                range
            );

            if (!chunk) {
                return mediaNotFound(reply);
            }

            return reply
                .code(206)
                .type(contentType)
                .header(
                    "Content-Range",
                    `bytes ${range.start}-${range.end}/${size}`
                )
                .header("Content-Length", chunk.length)
                .send(chunk);
        }
    }

    // Retrieve complete content when required
    const data = completeFile?.data ??
        await getMediaContent(
            mediaId,
            scope,
            file.fileHash
        );

    if (!data) {
        return mediaNotFound(reply);
    }

    return reply
        .code(200)
        .type(contentType)
        .header("Content-Length", data.length)
        .send(data);
};

// Serve publicly accessible media
export const getPublicMedia = async (
    request: FastifyRequest<{ Params: MediaParams }>,
    reply: FastifyReply
) => {
    return serveMedia(request, reply, "public");
};

// Serve authenticated CMS media
export const getAdminMedia = async (
    request: FastifyRequest<{ Params: MediaParams }>,
    reply: FastifyReply
) => {
    const user = request.authUser;

    if (!user) {
        return reply.code(401).send({
            success: false,
            message: "Authentication required.",
        });
    }

    return serveMedia(
        request,
        reply,
        user.role === "demo" ? "demo" : "admin"
    );
};
