import { api } from "../lib/api";

import type {
    Administrator,
    CreateAdministratorInput,
    AdministratorCredentials,
    AdministratorActionResult,
    AdministratorPasswordResetResult,
    DeletedAdministrator,
} from "../types/administrator";

const ADMINISTRATORS_ENDPOINT = "/admin/administrators";

// Get all administrators
export const getAdministrators = async (
    signal?: AbortSignal
): Promise<Administrator[]> => {
    const response = await api<Administrator[]>(
        ADMINISTRATORS_ENDPOINT,
        {
            method: "GET",
            signal,
        }
    );

    if (!Array.isArray(response.data)) {
        throw new Error("Invalid administrators response.");
    }

    return response.data;
};

// Create administrator
export const createAdministrator = async (
    input: CreateAdministratorInput
): Promise<AdministratorCredentials> => {
    const response = await api<AdministratorCredentials>(
        ADMINISTRATORS_ENDPOINT,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(input),
        }
    );

    return response.data;
};

// Suspend or reactivate administrator
export const updateAdministratorStatus = async (
    id: string,
    isActive: boolean
): Promise<AdministratorActionResult> => {
    const response = await api<AdministratorActionResult>(
        `${ADMINISTRATORS_ENDPOINT}/${encodeURIComponent(id)}/status`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ isActive }),
        }
    );

    return response.data;
};

// Generate a new temporary password
export const resetAdministratorPassword = async (
    id: string
): Promise<AdministratorPasswordResetResult> => {
    const response = await api<AdministratorPasswordResetResult>(
        `${ADMINISTRATORS_ENDPOINT}/${encodeURIComponent(id)}/reset-password`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({}),
        }
    );

    return response.data;
};

// Revoke administrator sessions
export const revokeAdministratorSessions = async (
    id: string
): Promise<AdministratorActionResult> => {
    const response = await api<AdministratorActionResult>(
        `${ADMINISTRATORS_ENDPOINT}/${encodeURIComponent(id)}/revoke-sessions`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({}),
        }
    );

    return response.data;
};

// Permanently delete administrator
export const deleteAdministrator = async (
    id: string
): Promise<DeletedAdministrator> => {
    const response = await api<DeletedAdministrator>(
        `${ADMINISTRATORS_ENDPOINT}/${encodeURIComponent(id)}`,
        {
            method: "DELETE",
        }
    );

    return response.data;
};
