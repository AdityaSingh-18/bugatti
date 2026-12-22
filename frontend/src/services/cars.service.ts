import { api } from "../lib/api";

import { uploadMedia } from "./media.service";

import type {
    Car,
    CreateCarPayload,
    UpdateCarPayload,
    CarMediaFiles,
} from "../types/car";

// Get published cars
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

// Get all admin cars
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

// Create car
export const createCar = async (
    payload: CreateCarPayload
): Promise<Car> => {
    const response = await api<Car>("/admin/cars", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });

    return response.data;
};

// Update car
export const updateCar = async (
    id: number,
    payload: UpdateCarPayload
): Promise<Car> => {
    const response = await api<Car>(`/admin/cars/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });

    return response.data;
};

// Upload selected media and save car
export const saveCarWithMedia = async (
    carId: number | null,
    values: Pick<Car, "name" | "text" | "imgAlt">,
    files: CarMediaFiles
): Promise<Car> => {
    if (carId === null && (!files.img || !files.logo)) {
        throw new Error("Car image and model logo are required.");
    }

    const [image, logo, video] = await Promise.all([
        files.img
            ? uploadMedia(files.img)
            : undefined,

        files.logo
            ? uploadMedia(files.logo)
            : undefined,

        files.video
            ? uploadMedia(files.video)
            : undefined,
    ]);

    const details = {
        name: values.name.trim(),
        text: values.text.trim(),
        imgAlt: values.imgAlt.trim(),
    };

    // Create a new draft
    if (carId === null) {
        if (!image || !logo) {
            throw new Error("Unable to upload required media.");
        }

        return createCar({
            ...details,
            imageId: image.id,
            logoId: logo.id,
            videoId: video?.id ?? null,
        });
    }

    // Update an existing car
    return updateCar(carId, {
        ...details,

        ...(image && {
            imageId: image.id,
        }),

        ...(logo && {
            logoId: logo.id,
        }),

        ...(video && {
            videoId: video.id,
        }),

        ...(files.video === null && {
            videoId: null,
        }),
    });
};

// Publish or unpublish car
export const updateCarPublication = async (
    id: number,
    isPublished: boolean
): Promise<Car> => {
    const response = await api<Car>(
        `/admin/cars/${id}/publish`,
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

// Delete car
export const deleteCar = async (
    id: number
): Promise<{ id: number }> => {
    const response = await api<{ id: number }>(
        `/admin/cars/${id}`,
        {
            method: "DELETE",
        }
    );

    return response.data;
};

// Reorder cars
type CarOrder = {
    id: number;
    displayOrder: number;
};

export const reorderCars = async (
    carIds: number[],
    previousIds: number[]
): Promise<CarOrder[]> => {
    const response = await api<CarOrder[]>(
        "/admin/cars/reorder",
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                carIds,
                previousIds,
            }),
        }
    );

    return response.data;
};
