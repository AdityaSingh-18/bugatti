import { api } from "../lib/api";
import { uploadMedia } from "./media.service";

import {
    MAX_PUBLISHED_STORIES,
    type BrandStory,
    type AdminBrandStory,
    type BrandStoryFields,
} from "../types/brandStory";

// Get published Brand Stories
export const getPublicBrandStories = async (
    signal?: AbortSignal
): Promise<BrandStory[]> => {
    const response = await api<BrandStory[]>(
        "/public/brand-stories",
        {
            method: "GET",
            signal,
        }
    );

    if (
        !Array.isArray(response.data) ||
        response.data.length > MAX_PUBLISHED_STORIES ||
        response.data.some(
            (story) =>
                !story ||
                !Number.isInteger(story.id) ||
                typeof story.title !== "string" ||
                typeof story.image !== "string" ||
                typeof story.imageAlt !== "string" ||
                typeof story.buttonText !== "string" ||
                (
                    story.buttonUrl !== null &&
                    typeof story.buttonUrl !== "string"
                ) ||
                !Number.isInteger(story.displayOrder)
        )
    ) {
        throw new Error("Invalid public Brand Stories response.");
    }

    return response.data;
};

// Get all Brand Stories
export const getAdminBrandStories = async (
    signal?: AbortSignal
): Promise<AdminBrandStory[]> => {
    const response = await api<AdminBrandStory[]>(
        "/admin/brand-stories",
        {
            method: "GET",
            signal,
        }
    );

    if (
        !Array.isArray(response.data) ||
        response.data.some(
            (story) =>
                !story ||
                !Number.isInteger(story.id) ||
                typeof story.title !== "string" ||
                typeof story.image !== "string" ||
                typeof story.imageAlt !== "string" ||
                typeof story.isPublished !== "boolean"
        )
    ) {
        throw new Error("Invalid Brand Stories response.");
    }

    return response.data;
};

// Create or update Brand Story
export const saveAdminBrandStory = async (
    story: AdminBrandStory | null,
    fields: BrandStoryFields,
    file: File | null
): Promise<AdminBrandStory> => {
    const imageId = file
        ? (await uploadMedia(file)).id
        : story?.imageId;

    if (!imageId) {
        throw new Error("Choose a story image.");
    }

    const path = story
        ? `/admin/brand-stories/${story.id}`
        : "/admin/brand-stories";

    const response = await api<AdminBrandStory>(
        path,
        {
            method: story ? "PATCH" : "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                title: fields.title.trim(),
                imageId,
                imageAlt: fields.imageAlt.trim(),
                buttonText: fields.buttonText.trim(),
                buttonUrl: fields.buttonUrl.trim() || null,
            }),
        }
    );

    return response.data;
};

export type StoryAction =
    | {
        kind: "publish";
        story: AdminBrandStory;
    }
    | {
        kind: "duplicate";
        story: AdminBrandStory;
    }
    | {
        kind: "delete";
        story: AdminBrandStory;
    }
    | {
        kind: "reorder";
        storyIds: number[];
        previousIds: number[];
    };

// Execute Brand Story management actions
export const runStoryAction = async (
    action: StoryAction
) => {
    const base = "/admin/brand-stories";

    const headers = {
        "Content-Type": "application/json",
    };

    switch (action.kind) {
        // Publish or unpublish
        case "publish":
            return api<{
                story: AdminBrandStory;
                publishedIds: number[];
            }>(
                `${base}/${action.story.id}/publish`,
                {
                    method: "PATCH",
                    headers,
                    body: JSON.stringify({
                        isPublished: !action.story.isPublished,
                    }),
                }
            );

        // Duplicate story
        case "duplicate":
            return api<AdminBrandStory>(
                `${base}/${action.story.id}/duplicate`,
                {
                    method: "POST",
                    headers,
                    body: "{}",
                }
            );

        // Delete story
        case "delete":
            return api<{
                id: number;
                publishedIds: number[];
            }>(
                `${base}/${action.story.id}`,
                {
                    method: "DELETE",
                }
            );

        // Reorder published stories
        case "reorder":
            return api<{
                publishedIds: number[];
            }>(
                `${base}/reorder`,
                {
                    method: "PATCH",
                    headers,
                    body: JSON.stringify({
                        storyIds: action.storyIds,
                        previousIds: action.previousIds,
                    }),
                }
            );
    }
};
