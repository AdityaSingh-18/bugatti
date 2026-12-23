import { api } from "../lib/api";

import type {
    AdminHero,
    BannerPayload,
} from "../types/banner";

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

// Create or update Hero Section
export const saveAdminHero = async (
    payload: BannerPayload
): Promise<AdminHero> => {
    const response = await api<AdminHero>("/admin/hero", {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });

    return response.data;
};
