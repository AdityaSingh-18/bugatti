import { api } from "../lib/api";

import type { UploadedMedia } from "../types/media";

export const MAX_MEDIA_SIZE = 4 * 1024 * 1024;

export const uploadMedia = async (
    file: File,
    signal?: AbortSignal
): Promise<UploadedMedia> => {
    if (!file.size) {
        throw new Error("Please select a non-empty file.");
    }

    if (file.size > MAX_MEDIA_SIZE) {
        throw new Error("File size cannot exceed 4 MiB.");
    }

    const response = await api<UploadedMedia>(
        "/admin/media",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/octet-stream",
                "X-File-Name": encodeURIComponent(file.name),
            },
            body: file,
            signal,
        }
    );

    const media = response.data;

    if (
        !media ||
        !Number.isInteger(media.id) ||
        media.id <= 0 ||
        typeof media.url !== "string"
    ) {
        throw new Error("Invalid media upload response.");
    }

    return media;
};
