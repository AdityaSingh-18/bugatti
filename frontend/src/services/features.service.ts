import { api } from "../lib/api";

import type {
    AdminFeature,
    BannerPayload,
} from "../types/banner";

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
