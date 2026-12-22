import {
    and,
    eq,
    exists,
    or,
    sql,
} from "drizzle-orm";

import { db } from "../db/index.js";

import {
    cars,
    media,
} from "../db/schema/index.js";

type MediaScope = "public" | "admin";

export const getMediaById = async (
    id: number,
    scope: MediaScope
) => {
    const publishedReference = db
        .select({
            id: cars.id,
        })
        .from(cars)
        .where(
            and(
                eq(cars.isPublished, true),
                or(
                    eq(cars.imageId, media.id),
                    eq(cars.logoId, media.id),
                    eq(cars.videoId, media.id)
                )
            )
        );

    const [record] = await db
        .select({
            id: media.id,
            fileName: media.fileName,
            mimeType: media.mimeType,
            fileSize: media.fileSize,
            fileHash: media.fileHash,
            content: sql<string>`encode(${media.data}, 'base64')`,
        })
        .from(media)
        .where(
            and(
                eq(media.id, id),
                scope === "public"
                    ? exists(publishedReference)
                    : undefined
            )
        )
        .limit(1);

    if (!record) {
        return null;
    }

    return {
        id: record.id,
        fileName: record.fileName,
        mimeType: record.mimeType,
        fileSize: record.fileSize,
        fileHash: record.fileHash,
        data: Buffer.from(record.content, "base64"),
    };
};
