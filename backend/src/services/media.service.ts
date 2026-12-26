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

export type MediaScope = "public" | "admin" | "demo";

export type MediaRange = {
    start: number;
    end: number;
};

// Build media access conditions
const getMediaAccessCondition = (
    scope: MediaScope
) => {
    // Administrators can access all uploaded media
    if (scope === "admin") {
        return undefined;
    }

    const publishedOnly = scope === "public";

    // Check banner references
    const bannerReference = db
        .select({
            id: banner.id,
        })
        .from(banner)
        .where(
            and(
                publishedOnly
                    ? eq(banner.isPublished, true)
                    : undefined,

                or(
                    eq(banner.videoId, media.id),
                    eq(banner.logoId, media.id)
                )
            )
        );

    // Check Brand Story references
    const brandStoryReference = db
        .select({
            id: brandStories.id,
        })
        .from(brandStories)
        .where(
            and(
                publishedOnly
                    ? eq(brandStories.isPublished, true)
                    : undefined,

                eq(brandStories.imageId, media.id)
            )
        );

    // Check car references
    const carReference = db
        .select({
            id: cars.id,
        })
        .from(cars)
        .where(
            and(
                publishedOnly
                    ? eq(cars.isPublished, true)
                    : undefined,

                or(
                    eq(cars.imageId, media.id),
                    eq(cars.logoId, media.id),
                    eq(cars.videoId, media.id)
                )
            )
        );

    // Check Live Post references
    const livePostReference = db
        .select({
            id: livePosts.id,
        })
        .from(livePosts)
        .where(
            and(
                publishedOnly
                    ? eq(livePosts.isPublished, true)
                    : undefined,

                eq(livePosts.imageId, media.id)
            )
        );

    return or(
        exists(bannerReference),
        exists(brandStoryReference),
        exists(carReference),
        exists(livePostReference)
    );
};

// Retrieve media metadata without binary content
export const getMediaMetadata = async (
    id: number,
    scope: MediaScope
) => {
    const [record] = await db
        .select({
            id: media.id,
            mimeType: media.mimeType,
            fileSize: media.fileSize,
            fileHash: media.fileHash,
        })
        .from(media)
        .where(
            and(
                eq(media.id, id),
                getMediaAccessCondition(scope)
            )
        )
        .limit(1);

    return record ?? null;
};

// Retrieve complete media in a single query
export const getMediaById = async (
    id: number,
    scope: MediaScope
) => {
    const [record] = await db
        .select({
            id: media.id,
            mimeType: media.mimeType,
            fileSize: media.fileSize,
            fileHash: media.fileHash,
            content: sql<string>`
                encode(${media.data}, 'base64')
            `,
        })
        .from(media)
        .where(
            and(
                eq(media.id, id),
                getMediaAccessCondition(scope)
            )
        )
        .limit(1);

    if (!record) {
        return null;
    }

    return {
        id: record.id,
        mimeType: record.mimeType,
        fileSize: record.fileSize,
        fileHash: record.fileHash,
        data: Buffer.from(record.content, "base64"),
    };
};

// Retrieve complete or partial binary content
export const getMediaContent = async (
    id: number,
    scope: MediaScope,
    fileHash: string,
    range?: MediaRange
) => {
    // PostgreSQL binary positions start at 1
    const content = range
        ? sql<string>`
            encode(
                substring(
                    ${media.data}
                    FROM ${range.start + 1}::integer
                    FOR ${range.end - range.start + 1}::integer
                ),
                'base64'
            )
        `
        : sql<string>`
            encode(${media.data}, 'base64')
        `;

    const [record] = await db
        .select({
            content,
        })
        .from(media)
        .where(
            and(
                eq(media.id, id),
                eq(media.fileHash, fileHash),
                getMediaAccessCondition(scope)
            )
        )
        .limit(1);

    if (!record) {
        return null;
    }

    return Buffer.from(record.content, "base64");
};
