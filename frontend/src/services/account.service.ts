import { api } from "../lib/api";

import type {
    UpdateProfileInput,
    UpdatedProfile,
    ChangePasswordInput,
    ChangePasswordResult,
} from "../types/account";

// Update authenticated account profile
export const updateAccountProfile = async (
    input: UpdateProfileInput
): Promise<UpdatedProfile> => {
    const response = await api<UpdatedProfile>(
        "/account/profile",
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(input),
        }
    );

    return response.data;
};

// Change authenticated account password
export const changeAccountPassword = async (
    input: ChangePasswordInput
): Promise<ChangePasswordResult> => {
    const response = await api<ChangePasswordResult>(
        "/account/change-password",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(input),
        }
    );

    if (
        response.data?.passwordChanged !== true ||
        response.data?.requiresSignIn !== true
    ) {
        throw new Error(
            "Unable to confirm the password change."
        );
    }

    return response.data;
};
