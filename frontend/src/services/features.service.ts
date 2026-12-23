import { api } from "../lib/api";

import type {
    AdminFeature,
    Banner,
    BannerPayload,
} from "../types/banner";

// Get public Feature Sections
export const getPublicFeatures = async (
    signal?: AbortSignal
): Promise<Banner[]> => {
    const response = await api<Banner[]>(
        "/public/features",
        {
            method: "GET",
            signal,
        }
    );

    if (
        !Array.isArray(response.data) ||
        response.data.some(
            (feature) => feature?.type !== "feature"
        )
    ) {
        throw new Error("Invalid Feature Sections response.");
    }

    return response.data;
};

// Get admin Feature Sections
export const getAdminFeatures = async (
    signal?: AbortSignal
): Promise<AdminFeature[]> => {
    const response = await api<AdminFeature[]>(
        "/admin/features",
        {
            method: "GET",
            signal,
        }
    );

    if (
        !Array.isArray(response.data) ||
        response.data.some(
            (feature) => feature?.type !== "feature"
        )
    ) {
        throw new Error("Invalid Feature Sections response.");
    }

    return response.data;
};

// Create or update Feature Section
export const saveAdminFeature = async (
    id: number | undefined,
    payload: BannerPayload
): Promise<AdminFeature> => {
    const creating = id === undefined;

    const path = creating
        ? "/admin/features"
        : `/admin/features/${id}`;

    const response = await api<AdminFeature>(path, {
        method: creating ? "POST" : "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });

    return response.data;
};

// Publish or unpublish Feature Section
export const setFeaturePublished = async (
    id: number,
    isPublished: boolean
) => {
    const response = await api<AdminFeature>(
        `/admin/features/${id}/publish`,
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

// Duplicate Feature Section
export const duplicateFeature = async (
    id: number
) => {
    const response = await api<AdminFeature>(
        `/admin/features/${id}/duplicate`,
        {
            method: "POST",
        }
    );

    return response.data;
};

// Delete Feature Section
export const deleteFeature = async (
    id: number
) => {
    const response = await api<{
        id: number;
        features: AdminFeature[];
    }>(
        `/admin/features/${id}`,
        {
            method: "DELETE",
        }
    );

    return response.data.features;
};

// Reorder Feature Sections
export const reorderFeatures = async (
    featureIds: number[],
    previousIds: number[]
) => {
    const response = await api<AdminFeature[]>(
        "/admin/features/reorder",
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                featureIds,
                previousIds,
            }),
        }
    );

    return response.data;
};
