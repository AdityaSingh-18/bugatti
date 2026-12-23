import {
    asc,
    desc,
    eq,
    sql,
} from "drizzle-orm";

import { db } from "../db/index.js";

import {
    withTransaction,
    type DatabaseTransaction,
} from "../db/transaction.js";

import {
    brandStories,
    media,
    type BrandStory,
} from "../db/schema/index.js";

import type {
    BrandStoryInput,
} from "../validators/brandStory.validator.js";

type StoryScope = "public" | "admin";

const allowedImageTypes = new Set([
    "image/avif",
    "image/jpeg",
    "image/png",
    "image/webp",
]);

// Brand Story service error
export class BrandStoryServiceError extends Error {
    statusCode: number;

    constructor(message: string, statusCode: number) {
        super(message);

        this.name = "BrandStoryServiceError";
        this.statusCode = statusCode;
    }
}

// Format Brand Story response
const formatBrandStory = (
    story: BrandStory,
    scope: StoryScope
) => {
    const mediaPath = scope === "public"
        ? "/api/media"
        : "/api/admin/media";

    const publicStory = {
        id: story.id,
        title: story.title,
        image: `${mediaPath}/${story.imageId}`,
        imageAlt: story.imageAlt,
        buttonText: story.buttonText,
        buttonUrl: story.buttonUrl,
        displayOrder: story.displayOrder,
    };

    if (scope === "admin") {
        return {
            ...publicStory,
            imageId: story.imageId,
            isPublished: story.isPublished,
            createdAt: story.createdAt,
            updatedAt: story.updatedAt,
        };
    }

    return publicStory;
};

// Lock Brand Story collection during management operations
const lockBrandStoryCollection = async (
    tx: DatabaseTransaction
) => {
    await tx.execute(
        sql`LOCK TABLE brand_stories IN SHARE ROW EXCLUSIVE MODE`
    );
};

// Validate Brand Story image
const validateStoryImage = async (
    tx: DatabaseTransaction,
    imageId: number
) => {
    const [image] = await tx
        .select({
            id: media.id,
            mimeType: media.mimeType,
        })
        .from(media)
        .where(eq(media.id, imageId))
        .limit(1);

    if (!image) {
        throw new BrandStoryServiceError(
            "Selected image does not exist.",
            400
        );
    }

    if (!allowedImageTypes.has(image.mimeType)) {
        throw new BrandStoryServiceError(
            "Unsupported image format. Use AVIF, JPEG, PNG or WebP.",
            400
        );
    }
};

// Prepare Brand Story content
const prepareBrandStoryContent = async (
    tx: DatabaseTransaction,
    input: BrandStoryInput
) => {
    await validateStoryImage(tx, input.imageId);

    return {
        title: input.title,
        imageId: input.imageId,
        imageAlt: input.imageAlt,
        buttonText: input.buttonText,
        buttonUrl: input.buttonUrl,
    };
};

// Get Brand Stories
export const getBrandStories = async (
    scope: StoryScope
) => {
    const stories = await db
        .select()
        .from(brandStories)
        .where(
            scope === "public"
                ? eq(brandStories.isPublished, true)
                : undefined
        )
        .orderBy(
            desc(brandStories.isPublished),
            asc(brandStories.displayOrder),
            desc(brandStories.createdAt),
            desc(brandStories.id)
        );

    return stories.map(
        (story) => formatBrandStory(story, scope)
    );
};

// Create Brand Story
export const createBrandStory = async (
    input: BrandStoryInput
) => {
    return withTransaction(async (tx) => {
        await lockBrandStoryCollection(tx);

        const content = await prepareBrandStoryContent(
            tx,
            input
        );

        const [publishedStory] = await tx
            .select({
                id: brandStories.id,
            })
            .from(brandStories)
            .where(eq(brandStories.isPublished, true))
            .limit(1);

        const isFirstPublishedStory = !publishedStory;

        const [story] = await tx
            .insert(brandStories)
            .values({
                ...content,
                isPublished: isFirstPublishedStory,
                displayOrder: isFirstPublishedStory ? 1 : null,
            })
            .returning();

        if (!story) {
            throw new BrandStoryServiceError(
                "Unable to create Brand Story.",
                500
            );
        }

        return formatBrandStory(story, "admin");
    });
};

// Update Brand Story
export const updateBrandStory = async (
    id: number,
    input: BrandStoryInput
) => {
    return withTransaction(async (tx) => {
        await lockBrandStoryCollection(tx);

        const [existingStory] = await tx
            .select({
                id: brandStories.id,
            })
            .from(brandStories)
            .where(eq(brandStories.id, id))
            .limit(1);

        if (!existingStory) {
            throw new BrandStoryServiceError(
                "Brand Story not found.",
                404
            );
        }

        const content = await prepareBrandStoryContent(
            tx,
            input
        );

        const [updatedStory] = await tx
            .update(brandStories)
            .set({
                ...content,
                updatedAt: new Date(),
            })
            .where(eq(brandStories.id, id))
            .returning();

        if (!updatedStory) {
            throw new BrandStoryServiceError(
                "Unable to update Brand Story.",
                409
            );
        }

        return formatBrandStory(updatedStory, "admin");
    });
};
