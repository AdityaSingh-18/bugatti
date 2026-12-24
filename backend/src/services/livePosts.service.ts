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
