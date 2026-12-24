import { api } from "../lib/api";

import { uploadMedia } from "./media.service";

import type {
    AdminLivePost,
    LivePostFields,
} from "../types/livePost";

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
