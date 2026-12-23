import { api } from "../lib/api";

import type {
    AdminBrandStory,
} from "../types/brandStory";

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
