import { api } from "../lib/api";

import type { Car } from "../types/car";

export const getPublicCars = async (
    signal?: AbortSignal
): Promise<Car[]> => {
    const response = await api<Car[]>("/public/cars", {
        method: "GET",
        signal,
    });

    if (!Array.isArray(response.data)) {
        throw new Error("Invalid car collection response.");
    }

    return response.data;
};

export const getAdminCars = async (
    signal?: AbortSignal
): Promise<Car[]> => {
    const response = await api<Car[]>("/admin/cars", {
        method: "GET",
        signal,
    });

    if (!Array.isArray(response.data)) {
        throw new Error("Invalid car collection response.");
    }

    return response.data;
};
