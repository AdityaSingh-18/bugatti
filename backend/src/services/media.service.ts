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
    banner,
    brandStories,
    livePosts,
} from "../db/schema/index.js";

type MediaScope = "public" | "admin";

// Get media by ID
export const getMediaById = async (
    id: number,
    scope: MediaScope
) => {
    // Check published banner references
    const publishedBannerReference = db
        .select({
            id: banner.id,
        })
        .from(banner)
        .where(
            and(
                eq(banner.isPublished, true),

                or(
                    eq(banner.videoId, media.id),
                    eq(banner.logoId, media.id)
                )
            )
        );

    // Check published Brand Story references
    const publishedBrandStoryReference = db
        .select({
            id: brandStories.id,
        })
        .from(brandStories)
        .where(
            and(
                eq(brandStories.isPublished, true),
                eq(brandStories.imageId, media.id)
            )
        );

    // Check published car references
    const publishedCarReference = db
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

    // Check published Live Post references
    const publishedLivePostReference = db
        .select({
            id: livePosts.id,
        })
        .from(livePosts)
        .where(
            and(
                eq(livePosts.isPublished, true),
                eq(livePosts.imageId, media.id)
            )
        );

    // Retrieve media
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
                    ? or(
                        exists(publishedBannerReference),
                        exists(publishedBrandStoryReference),
                        exists(publishedCarReference),
                        exists(publishedLivePostReference)
                    )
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
