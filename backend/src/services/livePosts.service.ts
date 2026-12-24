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
    livePosts,
    media,
    type LivePost,
} from "../db/schema/index.js";

import {
    LivePostError,
    type LivePostInput,
} from "../validators/livePost.validator.js";

const PUBLIC_POST_LIMIT = 6;

// Supported Live Post image types
const allowedImageTypes = new Set([
    "image/avif",
    "image/jpeg",
    "image/png",
    "image/webp",
]);

// Find Live Post by ID
const findLivePost = async (
    tx: DatabaseTransaction,
    id: number
) => {
    const [post] = await tx
        .select()
        .from(livePosts)
        .where(eq(livePosts.id, id))
        .limit(1);

    if (!post) {
        throw new LivePostError(
            "Live Post not found.",
            404
        );
    }

    return post;
};

// Get published Live Posts inside a transaction
const getPublishedLivePosts = async (
    tx: DatabaseTransaction
) => {
    return tx
        .select({
            id: livePosts.id,
            displayOrder: livePosts.displayOrder,
        })
        .from(livePosts)
        .where(
            eq(livePosts.isPublished, true)
        )
        .orderBy(
            asc(livePosts.displayOrder),
            asc(livePosts.id)
        );
};

// Get updated admin collection
const getUpdatedLivePosts = async (
    tx: DatabaseTransaction
) => {
    const posts = await tx
        .select()
        .from(livePosts)
        .orderBy(
            desc(livePosts.isPublished),
            asc(livePosts.displayOrder),
            desc(livePosts.createdAt),
            desc(livePosts.id)
        );

    return posts.map(formatAdminLivePost);
};

// Apply updated published post order
const applyLivePostOrder = async (
    tx: DatabaseTransaction,
    postIds: number[]
) => {
    if (postIds.length === 0) return;

    const order = JSON.stringify(postIds);

    // Temporarily release occupied display positions
    await tx.execute(
        sql`
            UPDATE live_posts
            SET
                is_published = false,
                display_order = NULL
            WHERE id IN (
                SELECT value::integer
                FROM jsonb_array_elements_text(
                    ${order}::jsonb
                )
            )
        `
    );

    // Assign new display positions
    await tx.execute(
        sql`
            UPDATE live_posts AS post
            SET
                is_published = true,
                display_order = ordered.position::integer,
                updated_at = NOW()
            FROM (
                SELECT
                    value::integer AS id,
                    position
                FROM jsonb_array_elements_text(
                    ${order}::jsonb
                ) WITH ORDINALITY AS items(value, position)
            ) AS ordered
            WHERE post.id = ordered.id
        `
    );
};

// Format public post response
const formatPublicLivePost = (post: LivePost) => {
    return {
        id: post.id,
        image: `/api/media/${post.imageId}`,
        imageAlt: post.imageAlt,
        likeCount: post.likeCount,
        commentCount: post.commentCount,
        displayOrder: post.displayOrder,
    };
};

// Format admin post response
const formatAdminLivePost = (post: LivePost) => {
    return {
        id: post.id,
        imageId: post.imageId,
        image: `/api/admin/media/${post.imageId}`,
        imageAlt: post.imageAlt,
        likeCount: post.likeCount,
        commentCount: post.commentCount,
        isPublished: post.isPublished,
        displayOrder: post.displayOrder,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt,
    };
};

// Lock Live Post collection
const lockLivePostCollection = async (
    tx: DatabaseTransaction
) => {
    await tx.execute(
        sql`
            LOCK TABLE live_posts
            IN SHARE ROW EXCLUSIVE MODE
        `
    );
};

// Validate Live Post image
const validateLivePostImage = async (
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
        throw new LivePostError(
            "Selected image does not exist."
        );
    }

    if (!allowedImageTypes.has(image.mimeType)) {
        throw new LivePostError(
            "Unsupported image format. Use AVIF, JPEG, PNG or WebP."
        );
    }
};

// Get published posts
export const getPublicLivePostList = async (
    offset: number
) => {
    const posts = await db
        .select()
        .from(livePosts)
        .where(
            eq(livePosts.isPublished, true)
        )
        .orderBy(
            asc(livePosts.displayOrder),
            asc(livePosts.id)
        )
        .limit(PUBLIC_POST_LIMIT + 1)
        .offset(offset);

    const hasMore = posts.length > PUBLIC_POST_LIMIT;

    const items = posts
        .slice(0, PUBLIC_POST_LIMIT)
        .map(formatPublicLivePost);

    return {
        items,
        hasMore,
        nextOffset: hasMore
            ? offset + items.length
            : null,
    };
};

// Get all admin posts
export const getAdminLivePostList = async () => {
    const posts = await db
        .select()
        .from(livePosts)
        .orderBy(
            desc(livePosts.isPublished),
            asc(livePosts.displayOrder),
            desc(livePosts.createdAt),
            desc(livePosts.id)
        );

    return posts.map(formatAdminLivePost);
};

// Create Live Post
export const createLivePost = async (
    input: LivePostInput
) => {
    return withTransaction(async (tx) => {
        await lockLivePostCollection(tx);

        await validateLivePostImage(
            tx,
            input.imageId
        );

        const [publishedPost] = await tx
            .select({
                id: livePosts.id,
            })
            .from(livePosts)
            .where(
                eq(livePosts.isPublished, true)
            )
            .limit(1);

        const isFirstPublishedPost = !publishedPost;

        const [post] = await tx
            .insert(livePosts)
            .values({
                imageId: input.imageId,
                imageAlt: input.imageAlt,
                likeCount: input.likeCount,
                commentCount: input.commentCount,
                isPublished: isFirstPublishedPost,
                displayOrder: isFirstPublishedPost ? 1 : null,
            })
            .returning();

        if (!post) {
            throw new LivePostError(
                "Unable to create Live Post.",
                500
            );
        }

        return formatAdminLivePost(post);
    });
};

// Update Live Post
export const updateLivePost = async (
    id: number,
    input: Partial<LivePostInput>
) => {
    return withTransaction(async (tx) => {
        await lockLivePostCollection(tx);

        const [existingPost] = await tx
            .select({
                id: livePosts.id,
            })
            .from(livePosts)
            .where(eq(livePosts.id, id))
            .limit(1);

        if (!existingPost) {
            throw new LivePostError(
                "Live Post not found.",
                404
            );
        }

        if (input.imageId !== undefined) {
            await validateLivePostImage(
                tx,
                input.imageId
            );
        }

        const [updatedPost] = await tx
            .update(livePosts)
            .set({
                ...input,
                updatedAt: new Date(),
            })
            .where(eq(livePosts.id, id))
            .returning();

        if (!updatedPost) {
            throw new LivePostError(
                "Unable to update Live Post.",
                409
            );
        }

        return formatAdminLivePost(updatedPost);
    });
};

// Delete Live Post
export const deleteLivePost = async (
    id: number
) => {
    return withTransaction(async (tx) => {
        await lockLivePostCollection(tx);

        const post = await findLivePost(tx, id);

        let remainingIds: number[] = [];

        if (post.isPublished) {
            const publishedPosts = await getPublishedLivePosts(tx);

            if (publishedPosts.length <= 1) {
                throw new LivePostError(
                    "At least one published post is required.",
                    409
                );
            }

            remainingIds = publishedPosts
                .filter((item) => item.id !== id)
                .map((item) => item.id);
        }

        const [deletedPost] = await tx
            .delete(livePosts)
            .where(eq(livePosts.id, id))
            .returning({
                id: livePosts.id,
            });

        if (!deletedPost) {
            throw new LivePostError(
                "Unable to delete Live Post.",
                409
            );
        }

        if (post.isPublished) {
            await applyLivePostOrder(
                tx,
                remainingIds
            );
        }

        return getUpdatedLivePosts(tx);
    });
};

// Duplicate Live Post
export const duplicateLivePost = async (
    id: number
) => {
    return withTransaction(async (tx) => {
        await lockLivePostCollection(tx);

        const post = await findLivePost(tx, id);

        const [duplicate] = await tx
            .insert(livePosts)
            .values({
                imageId: post.imageId,
                imageAlt: post.imageAlt,
                likeCount: post.likeCount,
                commentCount: post.commentCount,
                isPublished: false,
                displayOrder: null,
            })
            .returning();

        if (!duplicate) {
            throw new LivePostError(
                "Unable to duplicate Live Post.",
                500
            );
        }

        return getUpdatedLivePosts(tx);
    });
};

// Update Live Post publication status
export const updateLivePostPublication = async (
    id: number,
    isPublished: boolean
) => {
    return withTransaction(async (tx) => {
        await lockLivePostCollection(tx);

        const post = await findLivePost(tx, id);

        // Return unchanged collection for repeated requests
        if (post.isPublished === isPublished) {
            return getUpdatedLivePosts(tx);
        }

        const publishedPosts = await getPublishedLivePosts(tx);

        if (isPublished) {
            const lastPosition =
                publishedPosts.at(-1)?.displayOrder ?? 0;

            const [publishedPost] = await tx
                .update(livePosts)
                .set({
                    isPublished: true,
                    displayOrder: lastPosition + 1,
                    updatedAt: new Date(),
                })
                .where(eq(livePosts.id, id))
                .returning({
                    id: livePosts.id,
                });

            if (!publishedPost) {
                throw new LivePostError(
                    "Unable to publish Live Post.",
                    409
                );
            }
        } else {
            if (publishedPosts.length <= 1) {
                throw new LivePostError(
                    "At least one published post is required.",
                    409
                );
            }

            const [unpublishedPost] = await tx
                .update(livePosts)
                .set({
                    isPublished: false,
                    displayOrder: null,
                    updatedAt: new Date(),
                })
                .where(eq(livePosts.id, id))
                .returning({
                    id: livePosts.id,
                });

            if (!unpublishedPost) {
                throw new LivePostError(
                    "Unable to unpublish Live Post.",
                    409
                );
            }

            const remainingIds = publishedPosts
                .filter((item) => item.id !== id)
                .map((item) => item.id);

            await applyLivePostOrder(
                tx,
                remainingIds
            );
        }

        return getUpdatedLivePosts(tx);
    });
};

// Reorder published Live Posts
export const reorderLivePosts = async (
    postIds: number[],
    previousIds: number[]
) => {
    return withTransaction(async (tx) => {
        await lockLivePostCollection(tx);

        const publishedPosts = await getPublishedLivePosts(tx);

        const currentIds = publishedPosts.map(
            (post) => post.id
        );

        // Detect concurrent collection changes
        if (
            currentIds.length !== previousIds.length ||
            currentIds.some(
                (id, index) => id !== previousIds[index]
            )
        ) {
            throw new LivePostError(
                "The post collection changed. Refresh and try again.",
                409
            );
        }

        const currentIdSet = new Set(currentIds);

        // Ensure every published post is included exactly once
        if (
            postIds.length !== currentIds.length ||
            new Set(postIds).size !== currentIds.length ||
            !postIds.every((id) => currentIdSet.has(id))
        ) {
            throw new LivePostError(
                "The order must contain every published post exactly once."
            );
        }

        const hasChanges = postIds.some(
            (id, index) => id !== currentIds[index]
        );

        if (hasChanges) {
            await applyLivePostOrder(
                tx,
                postIds
            );
        }

        return getUpdatedLivePosts(tx);
    });
};
