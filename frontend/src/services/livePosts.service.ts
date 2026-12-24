import { api } from "../lib/api";

import { uploadMedia } from "./media.service";

import type {
    AdminLivePost,
    LivePost,
    LivePostFields,
    PublicLivePostsResponse,
} from "../types/livePost";

// Get published Live Posts
export const getPublicLivePosts = async (
    offset = 0,
    signal?: AbortSignal
): Promise<PublicLivePostsResponse> => {
    const response = await api<LivePost[]>(
        `/public/posts?offset=${offset}`,
        {
            method: "GET",
            signal,
        }
    );

    if (
        !Array.isArray(response.data) ||
        response.data.some(
            (post) =>
                !post ||
                !Number.isInteger(post.id) ||
                typeof post.image !== "string" ||
                !post.image.trim() ||
                typeof post.imageAlt !== "string" ||
                !Number.isInteger(post.likeCount) ||
                post.likeCount < 0 ||
                !Number.isInteger(post.commentCount) ||
                post.commentCount < 0 ||
                !Number.isInteger(post.displayOrder) ||
                (post.displayOrder ?? 0) < 1
        )
    ) {
        throw new Error("Invalid Live Posts response.");
    }

    const pagination = response.pagination;

    if (
        !pagination ||
        typeof pagination.hasMore !== "boolean" ||
        (
            pagination.hasMore
                ? !Number.isSafeInteger(pagination.nextOffset) ||
                    (pagination.nextOffset ?? 0) <= offset ||
                    response.data.length === 0
                : pagination.nextOffset !== null
        )
    ) {
        throw new Error("Invalid Live Posts pagination.");
    }

    return {
        posts: response.data,
        hasMore: pagination.hasMore,
        nextOffset: pagination.nextOffset,
    };
};

// Get all admin Live Posts
export const getAdminLivePosts = async (
    signal?: AbortSignal
): Promise<AdminLivePost[]> => {
    const response = await api<AdminLivePost[]>(
        "/admin/posts",
        {
            method: "GET",
            signal,
        }
    );

    if (
        !Array.isArray(response.data) ||
        response.data.some(
            (post) =>
                !post ||
                !Number.isInteger(post.id) ||
                !Number.isInteger(post.imageId) ||
                typeof post.image !== "string" ||
                typeof post.imageAlt !== "string" ||
                !Number.isInteger(post.likeCount) ||
                post.likeCount < 0 ||
                !Number.isInteger(post.commentCount) ||
                post.commentCount < 0 ||
                typeof post.isPublished !== "boolean" ||
                typeof post.createdAt !== "string" ||
                typeof post.updatedAt !== "string" ||
                (
                    post.isPublished
                        ? !Number.isInteger(post.displayOrder) ||
                            (post.displayOrder ?? 0) < 1
                        : post.displayOrder !== null
                )
        )
    ) {
        throw new Error("Invalid Live Posts response.");
    }

    return response.data;
};

// Create or update Live Post
export const saveAdminLivePost = async (
    post: AdminLivePost | null,
    fields: LivePostFields,
    file: File | null
): Promise<AdminLivePost> => {
    const imageId = file
        ? (await uploadMedia(file)).id
        : post?.imageId;

    if (!imageId) {
        throw new Error("Choose a post image.");
    }

    const path = post
        ? `/admin/posts/${post.id}`
        : "/admin/posts";

    const response = await api<AdminLivePost>(
        path,
        {
            method: post ? "PATCH" : "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                imageId,
                imageAlt: fields.imageAlt.trim().normalize("NFC"),
                likeCount: fields.likeCount,
                commentCount: fields.commentCount,
            }),
        }
    );

    return response.data;
};

// Delete Live Post
export const deleteAdminLivePost = async (
    id: number
): Promise<AdminLivePost[]> => {
    const response = await api<AdminLivePost[]>(
        `/admin/posts/${id}`,
        {
            method: "DELETE",
        }
    );

    return response.data;
};

// Duplicate Live Post
export const duplicateAdminLivePost = async (
    id: number
): Promise<AdminLivePost[]> => {
    const response = await api<AdminLivePost[]>(
        `/admin/posts/${id}/duplicate`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({}),
        }
    );

    return response.data;
};

// Update Live Post publication status
export const updateAdminLivePostPublication = async (
    id: number,
    isPublished: boolean
): Promise<AdminLivePost[]> => {
    const response = await api<AdminLivePost[]>(
        `/admin/posts/${id}/publish`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                isPublished,
            }),
        }
    );

    return response.data;
};

// Reorder published Live Posts
export const reorderAdminLivePosts = async (
    postIds: number[],
    previousIds: number[]
): Promise<AdminLivePost[]> => {
    const response = await api<AdminLivePost[]>(
        "/admin/posts/reorder",
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                postIds,
                previousIds,
            }),
        }
    );

    return response.data;
};
