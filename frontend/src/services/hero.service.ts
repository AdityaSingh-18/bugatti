import { api } from "../lib/api";

import type { AdminHero } from "../types/banner";

// Get admin Hero Section
export const getAdminHero = async (
    signal?: AbortSignal
): Promise<AdminHero | null> => {
    const response = await api<AdminHero | null>(
        "/admin/hero",
        {
            method: "GET",
            signal,
        }
    );

    if (
        response.data !== null &&
        response.data?.type !== "hero"
    ) {
        throw new Error("Invalid Hero Section response.");
    }

    return response.data;
};
