import type {
    FastifyReply,
    FastifyRequest,
} from "fastify";

import { fileTypeFromBuffer } from "file-type";

import {
    uploadMedia,
} from "../../services/mediaUpload.service.js";

const allowedTypes = new Set([
    "image/avif",
    "image/jpeg",
    "image/png",
    "image/webp",
    "video/mp4",
    "video/webm",
]);

export const MAX_MEDIA_SIZE = 4 * 1024 * 1024;

export const uploadAdminMedia = async (
    request: FastifyRequest<{ Body: Buffer }>,
    reply: FastifyReply
) => {
    const data = request.body;

    if (!Buffer.isBuffer(data) || data.length === 0) {
        return reply.code(400).send({
            success: false,
            message: "Please select a non-empty file.",
        });
    }

    if (data.length > MAX_MEDIA_SIZE) {
        return reply.code(413).send({
            success: false,
            message: "File size cannot exceed 4 MiB.",
        });
    }

    const fileNameHeader = request.headers["x-file-name"];

    if (
        typeof fileNameHeader !== "string" ||
        !fileNameHeader.trim()
    ) {
        return reply.code(400).send({
            success: false,
            message: "File name is required.",
        });
    }

    let fileName: string;

    try {
        fileName = decodeURIComponent(fileNameHeader).trim();
    } catch {
        return reply.code(400).send({
            success: false,
            message: "Invalid file name.",
        });
    }

    if (
        !fileName ||
        fileName.length > 255 ||
        /[/\\]/.test(fileName) ||
        fileName === "." ||
        fileName === ".." ||
        Array.from(fileName).some((char) => {
            const code = char.charCodeAt(0);

            return code < 32 || code === 127;
        })
    ) {
        return reply.code(400).send({
            success: false,
            message: "Invalid file name.",
        });
    }

    const fileType = await fileTypeFromBuffer(data)
        .catch(() => undefined);

    if (!fileType || !allowedTypes.has(fileType.mime)) {
        return reply.code(415).send({
            success: false,
            message:
                "Unsupported file format. Use AVIF, JPEG, PNG, WebP, MP4 or WebM.",
        });
    }

    const { file, isDuplicate } = await uploadMedia({
        fileName,
        mimeType: fileType.mime,
        data,
    });

    return reply.code(isDuplicate ? 200 : 201).send({
        success: true,
        data: {
            ...file,
            url: `/api/admin/media/${file.id}`,
            isDuplicate,
        },
    });
};
