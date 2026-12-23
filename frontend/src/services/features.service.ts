import { api } from "../lib/api";

import type { AdminFeature } from "../types/banner";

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
