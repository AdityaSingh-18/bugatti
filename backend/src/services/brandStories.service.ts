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

const MAX_PUBLISHED = 3;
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

// Find an existing Brand Story
const findStory = async (
    tx: DatabaseTransaction,
    id: number
) => {
    const [story] = await tx
        .select()
        .from(brandStories)
        .where(eq(brandStories.id, id))
        .limit(1);

    if (!story) {
        throw new BrandStoryServiceError(
            "Brand Story not found.",
            404
        );
    }

    return story;
};

// Get published Brand Story IDs in display order
const publishedIds = async (
    tx: DatabaseTransaction
) => {
    const rows = await tx
        .select({
            id: brandStories.id,
        })
        .from(brandStories)
        .where(eq(brandStories.isPublished, true))
        .orderBy(asc(brandStories.displayOrder));

    return rows.map((row) => row.id);
};

// Prevent removal of the last published story
const checkRemoval = (
    story: BrandStory,
    ids: number[]
) => {
    if (story.isPublished && ids.length <= 1) {
        throw new BrandStoryServiceError(
            "Keep at least one story published.",
            409
        );
    }
};

// Apply published display positions
const applyOrder = async (
    tx: DatabaseTransaction,
    ids: number[]
) => {
    await tx.execute(
        sql`
            SET CONSTRAINTS brand_stories_display_order_unique DEFERRED
        `
    );

    for (const [index, id] of ids.entries()) {
        await tx
            .update(brandStories)
            .set({
                displayOrder: index + 1,
            })
            .where(eq(brandStories.id, id));
    }
};

// Publish or unpublish Brand Story
export const setStoryPublished = async (
    id: number,
    isPublished: boolean
) => {
    return withTransaction(async (tx) => {
        await lockBrandStoryCollection(tx);

        const story = await findStory(tx, id);
        const ids = await publishedIds(tx);

        // Return existing state when no change is required
        if (story.isPublished === isPublished) {
            return {
                story: formatBrandStory(story, "admin"),
                publishedIds: ids,
            };
        }

        // Prevent publishing more than three stories
        if (
            isPublished &&
            ids.length >= MAX_PUBLISHED
        ) {
            throw new BrandStoryServiceError(
                "Only three stories can be published at once.",
                409
            );
        }

        // Prevent unpublishing the last published story
        if (!isPublished) {
            checkRemoval(story, ids);
        }

        const next = isPublished
            ? [...ids, id]
            : ids.filter((value) => value !== id);

        const [updated] = await tx
            .update(brandStories)
            .set({
                isPublished,
                displayOrder: isPublished ? next.length : null,
            })
            .where(eq(brandStories.id, id))
            .returning();

        if (!updated) {
            throw new BrandStoryServiceError(
                "Unable to update the publication status.",
                409
            );
        }

        // Remove gaps after unpublishing
        if (!isPublished) {
            await applyOrder(tx, next);
        }

        return {
            story: formatBrandStory(updated, "admin"),
            publishedIds: next,
        };
    });
};

// Delete Brand Story
export const deleteBrandStory = async (
    id: number
) => {
    return withTransaction(async (tx) => {
        await lockBrandStoryCollection(tx);

        const story = await findStory(tx, id);
        const ids = await publishedIds(tx);

        checkRemoval(story, ids);

        await tx
            .delete(brandStories)
            .where(eq(brandStories.id, id));

        const next = ids.filter(
            (value) => value !== id
        );

        // Remove gaps after deleting a published story
        if (story.isPublished) {
            await applyOrder(tx, next);
        }

        return {
            id,
            publishedIds: next,
        };
    });
};

// Duplicate Brand Story
export const duplicateBrandStory = async (
    id: number
) => {
    return withTransaction(async (tx) => {
        await lockBrandStoryCollection(tx);

        const story = await findStory(tx, id);

        const content = await prepareBrandStoryContent(
            tx,
            story
        );

        const suffix = " (Copy)";

        const title = Array.from(story.title)
            .slice(0, 150 - suffix.length)
            .join("")
            .trimEnd() + suffix;

        const [copy] = await tx
            .insert(brandStories)
            .values({
                ...content,
                title,
                isPublished: false,
                displayOrder: null,
            })
            .returning();

        if (!copy) {
            throw new BrandStoryServiceError(
                "Unable to duplicate Brand Story.",
                500
            );
        }

        return formatBrandStory(copy, "admin");
    });
};

// Reorder published Brand Stories
export const reorderBrandStories = async (
    storyIds: number[],
    previousIds: number[]
) => {
    return withTransaction(async (tx) => {
        await lockBrandStoryCollection(tx);

        const ids = await publishedIds(tx);

        // Prevent overwriting a newer display order
        if (
            ids.length !== previousIds.length ||
            ids.some(
                (id, index) => id !== previousIds[index]
            )
        ) {
            throw new BrandStoryServiceError(
                "The published stories changed. Refresh and try again.",
                409
            );
        }

        // Ensure every published story is included exactly once
        if (
            storyIds.length !== ids.length ||
            new Set(storyIds).size !== ids.length ||
            storyIds.some((id) => !ids.includes(id))
        ) {
            throw new BrandStoryServiceError(
                "Include each published story exactly once.",
                400
            );
        }

        const hasChanges = storyIds.some(
            (id, index) => id !== ids[index]
        );

        if (hasChanges) {
            await applyOrder(tx, storyIds);
        }

        return {
            publishedIds: storyIds,
        };
    });
};
