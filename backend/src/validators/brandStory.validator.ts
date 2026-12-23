export type BrandStoryInput = {
    title: string;
    imageId: number;
    imageAlt: string;
    buttonText: string;
    buttonUrl: string | null;
};

type ValidationResult =
    | {
        valid: true;
        data: BrandStoryInput;
    }
    | {
        valid: false;
        message: string;
    };

// Validate PostgreSQL integer ID
export const isValidBrandStoryId = (
    value: unknown
): value is number => {
    return (
        typeof value === "number" &&
        Number.isSafeInteger(value) &&
        value > 0 &&
        value <= 2147483647
    );
};

// Validate button URL
const isValidButtonUrl = (value: string): boolean => {
    if (/[\s\\\u0000-\u001f\u007f]/u.test(value)) {
        return false;
    }

    // Internal website links
    if (value.startsWith("/")) {
        return !value.startsWith("//");
    }

    // Homepage section anchors
    if (value.startsWith("#")) {
        return value.length > 1;
    }

    // External HTTPS links
    if (!/^https:\/\/[^/]/i.test(value)) {
        return false;
    }

    try {
        const url = new URL(value);

        return !url.username && !url.password;
    } catch {
        return false;
    }
};

// Validate Brand Story input
export const validateBrandStory = (
    body: unknown
): ValidationResult => {
    if (
        !body ||
        typeof body !== "object" ||
        Array.isArray(body)
    ) {
        return {
            valid: false,
            message: "Invalid request body.",
        };
    }

    const input = body as Record<string, unknown>;

    const allowedFields = [
        "title",
        "imageId",
        "imageAlt",
        "buttonText",
        "buttonUrl",
    ];

    if (
        Object.keys(input).some(
            (key) => !allowedFields.includes(key)
        )
    ) {
        return {
            valid: false,
            message: "Unexpected fields in request body.",
        };
    }

    // Title
    if (
        typeof input.title !== "string" ||
        !input.title.trim()
    ) {
        return {
            valid: false,
            message: "Story title is required.",
        };
    }

    const title = input.title.trim();
    if (title.length > 150) {
        return {
            valid: false,
            message: "Story title cannot exceed 150 characters.",
        };
    }

    // Image
    if (!isValidBrandStoryId(input.imageId)) {
        return {
            valid: false,
            message: "A valid story image is required.",
        };
    }

    // Image alt
    if (
        typeof input.imageAlt !== "string" ||
        !input.imageAlt.trim()
    ) {
        return {
            valid: false,
            message: "Image alt text is required.",
        };
    }

    const imageAlt = input.imageAlt.trim();
    if (imageAlt.length > 300) {
        return {
            valid: false,
            message: "Image alt text cannot exceed 300 characters.",
        };
    }

    // Button text
    if (
        typeof input.buttonText !== "string" ||
        !input.buttonText.trim()
    ) {
        return {
            valid: false,
            message: "Button text is required.",
        };
    }

    const buttonText = input.buttonText.trim();
    if (buttonText.length > 80) {
        return {
            valid: false,
            message: "Button text cannot exceed 80 characters.",
        };
    }

    // Optional button URL
    let buttonUrl: string | null = null;
    if (
        input.buttonUrl !== undefined &&
        input.buttonUrl !== null
    ) {
        if (typeof input.buttonUrl !== "string") {
            return {
                valid: false,
                message: "Invalid button URL.",
            };
        }

        const url = input.buttonUrl.trim();

        if (url.length > 2048) {
            return {
                valid: false,
                message: "Button URL cannot exceed 2048 characters.",
            };
        }

        if (url && !isValidButtonUrl(url)) {
            return {
                valid: false,
                message: "Enter a valid internal path, anchor or HTTPS URL.",
            };
        }

        buttonUrl = url || null;
    }

    return {
        valid: true,
        data: {
            title,
            imageId: input.imageId,
            imageAlt,
            buttonText,
            buttonUrl,
        },
    };
};
