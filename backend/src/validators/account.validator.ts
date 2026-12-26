export type UpdateProfileInput = {
    name: string;
};

export type ChangePasswordInput = {
    currentPassword: string;
    newPassword: string;
};

type ValidationResult<T> =
    | {
        success: true;
        data: T;
    }
    | {
        success: false;
        message: string;
    };

// Validate request body
const isValidBody = (
    body: unknown
): body is Record<string, unknown> => {
    return (
        body !== null &&
        typeof body === "object" &&
        !Array.isArray(body)
    );
};

// Validate profile update
export const validateProfileInput = (
    body: unknown
): ValidationResult<UpdateProfileInput> => {
    if (!isValidBody(body)) {
        return {
            success: false,
            message: "Invalid request body.",
        };
    }

    if (
        Object.keys(body).length !== 1 ||
        !Object.hasOwn(body, "name")
    ) {
        return {
            success: false,
            message: "Only the display name can be updated.",
        };
    }

    if (typeof body.name !== "string") {
        return {
            success: false,
            message: "A valid name is required.",
        };
    }

    const name = body.name.trim().normalize("NFC");

    if (!name) {
        return {
            success: false,
            message: "Name is required.",
        };
    }

    if (name.length > 100) {
        return {
            success: false,
            message: "Name cannot exceed 100 characters.",
        };
    }

    const hasControlCharacters = Array.from(name).some(
        (character) => {
            const code = character.charCodeAt(0);

            return code < 32 || code === 127;
        }
    );

    if (hasControlCharacters) {
        return {
            success: false,
            message: "Name contains invalid characters.",
        };
    }

    return {
        success: true,
        data: {
            name,
        },
    };
};

// Validate password change
export const validatePasswordInput = (
    body: unknown
): ValidationResult<ChangePasswordInput> => {
    if (!isValidBody(body)) {
        return {
            success: false,
            message: "Invalid request body.",
        };
    }

    if (
        Object.keys(body).length !== 2 ||
        !Object.hasOwn(body, "currentPassword") ||
        !Object.hasOwn(body, "newPassword")
    ) {
        return {
            success: false,
            message: "Current and new passwords are required.",
        };
    }

    const {
        currentPassword,
        newPassword,
    } = body;

    if (
        typeof currentPassword !== "string" ||
        !currentPassword ||
        currentPassword.length > 128
    ) {
        return {
            success: false,
            message: "A valid current password is required.",
        };
    }

    if (
        typeof newPassword !== "string" ||
        !newPassword.trim()
    ) {
        return {
            success: false,
            message: "A new password is required.",
        };
    }

    if (newPassword.length < 12) {
        return {
            success: false,
            message: "New password must contain at least 12 characters.",
        };
    }

    if (newPassword.length > 128) {
        return {
            success: false,
            message: "New password cannot exceed 128 characters.",
        };
    }

    if (currentPassword === newPassword) {
        return {
            success: false,
            message: "New password must be different from your current password.",
        };
    }

    return {
        success: true,
        data: {
            currentPassword,
            newPassword,
        },
    };
};
