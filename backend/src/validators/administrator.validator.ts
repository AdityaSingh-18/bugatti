export type CreateAdministratorInput = {
    name: string;
    email: string;
};

type ValidationResult =
    | {
        success: true;
        data: CreateAdministratorInput;
    }
    | {
        success: false;
        message: string;
    };

// Validate administrator creation
export const validateAdministratorInput = (
    body: unknown
): ValidationResult => {
    if (
        !body ||
        typeof body !== "object" ||
        Array.isArray(body)
    ) {
        return {
            success: false,
            message: "Invalid request body.",
        };
    }

    const input = body as Record<string, unknown>;

    // Restrict accepted fields
    const allowedFields = new Set([
        "name",
        "email",
    ]);

    if (
        Object.keys(input).some(
            (key) => !allowedFields.has(key)
        )
    ) {
        return {
            success: false,
            message: "Unexpected administrator fields.",
        };
    }

    // Validate name
    if (typeof input.name !== "string") {
        return {
            success: false,
            message: "Administrator name is required.",
        };
    }

    const name = input.name.trim().normalize("NFC");

    if (!name) {
        return {
            success: false,
            message: "Administrator name is required.",
        };
    }

    if (name.length > 100) {
        return {
            success: false,
            message: "Name cannot exceed 100 characters.",
        };
    }

    if (
        Array.from(name).some((character) => {
            const code = character.charCodeAt(0);

            return code < 32 || code === 127;
        })
    ) {
        return {
            success: false,
            message: "Name contains invalid characters.",
        };
    }

    // Validate email
    if (typeof input.email !== "string") {
        return {
            success: false,
            message: "Email address is required.",
        };
    }

    const email = input.email.trim().toLowerCase();

    if (!email) {
        return {
            success: false,
            message: "Email address is required.",
        };
    }

    if (
        email.length > 254 ||
        !/^[a-z0-9](?:[a-z0-9._%+-]*[a-z0-9])?@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i.test(email) ||
        email.includes("..") ||
        email.split("@")[0]!.length > 64
    ) {
        return {
            success: false,
            message: "Enter a valid email address.",
        };
    }

    return {
        success: true,
        data: {
            name,
            email,
        },
    };
};
