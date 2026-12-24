import { api } from "../lib/api";

import type { AdminLivePost } from "../types/livePost";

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