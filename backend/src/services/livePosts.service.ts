import {
    asc,
    desc,
    eq,
} from "drizzle-orm";

import { db } from "../db/index.js";

import {
    livePosts,
    type LivePost,
} from "../db/schema/index.js";

const PUBLIC_POST_LIMIT = 6;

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
