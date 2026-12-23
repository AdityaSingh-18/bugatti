export type BannerInput = {
    title: string;
    subtitle: string;
    logoAlt: string;
    buttonText: string;
    buttonUrl: string | null;
    videoId?: number;
    logoId?: number;
};

type ValidationResult =
    | {
        success: true;
        data: BannerInput;
    }
    | {
        success: false;
        message: string;
    };

type ValidationMode = "create" | "update";

// Validate database IDs
export const isValidBannerId = (
    value: unknown
): value is number => {
    return (
        typeof value === "number" &&
        Number.isSafeInteger(value) &&
        value > 0 &&
        value <= 2147483647
    );
};

// Validate CTA destination
const isValidButtonUrl = (value: string): boolean => {
    if (
        value.length > 2048 ||
        value.includes("\\") ||
        /\s/.test(value) ||
        Array.from(value).some((char) => {
            const code = char.charCodeAt(0);

            return code < 32 || code === 127;
        })
    ) {
        return false;
    }

    // Internal website routes
    if (value.startsWith("/") && !value.startsWith("//")) {
        return true;
    }

    // Page anchors
    if (value.startsWith("#")) {
        return /^#[a-zA-Z][\w-]*$/.test(value);
    }

    // External HTTPS destinations
    try {
        const url = new URL(value);

        return (
            url.protocol === "https:" &&
            !url.username &&
            !url.password
        );
    } catch {
        return false;
    }
};

// Validate banner content
export const validateBanner = (
    body: unknown,
    mode: ValidationMode
): ValidationResult => {
    if (
        !body ||
        typeof body !== "object" ||
        Array.isArray(body)
    ) {
        return {
            success: false,
            message: "Invalid banner data.",
        };
    }

    const input = body as Record<string, unknown>;

    const {
        title,
        subtitle,
        logoAlt,
        buttonText,
        buttonUrl,
        videoId,
        logoId,
    } = input;

    // Title
    if (typeof title !== "string" || !title.trim()) {
        return {
            success: false,
            message: "Banner title is required.",
        };
    }

    if (title.trim().length > 150) {
        return {
            success: false,
            message: "Banner title cannot exceed 150 characters.",
        };
    }

    // Subtitle
    if (typeof subtitle !== "string" || !subtitle.trim()) {
        return {
            success: false,
            message: "Subtitle is required.",
        };
    }

    if (subtitle.trim().length > 300) {
        return {
            success: false,
            message: "Subtitle cannot exceed 300 characters.",
        };
    }

    // Logo alt text
    if (typeof logoAlt !== "string" || !logoAlt.trim()) {
        return {
            success: false,
            message: "Logo alt text is required.",
        };
    }

    if (logoAlt.trim().length > 255) {
        return {
            success: false,
            message: "Logo alt text cannot exceed 255 characters.",
        };
    }

    // Button text
    if (typeof buttonText !== "string" || !buttonText.trim()) {
        return {
            success: false,
            message: "Button text is required.",
        };
    }

    if (buttonText.trim().length > 100) {
        return {
            success: false,
            message: "Button text cannot exceed 100 characters.",
        };
    }

    // Button URL
    let normalizedUrl: string | null = null;

    if (buttonUrl !== undefined && buttonUrl !== null) {
        if (typeof buttonUrl !== "string") {
            return {
                success: false,
                message: "Invalid button URL.",
            };
        }

        const url = buttonUrl.trim();

        if (url && !isValidButtonUrl(url)) {
            return {
                success: false,
                message:
                    "Enter a valid HTTPS URL, internal path or page anchor.",
            };
        }

        normalizedUrl = url || null;
    }

    // Background video
    if (
        (mode === "create" || videoId !== undefined) &&
        !isValidBannerId(videoId)
    ) {
        return {
            success: false,
            message: "A valid background video is required.",
        };
    }

    // Banner logo
    if (
        (mode === "create" || logoId !== undefined) &&
        !isValidBannerId(logoId)
    ) {
        return {
            success: false,
            message: "A valid banner logo is required.",
        };
    }

    // Distinct media references
    if (
        videoId !== undefined &&
        logoId !== undefined &&
        videoId === logoId
    ) {
        return {
            success: false,
            message: "Logo and video must be different media files.",
        };
    }

    return {
        success: true,
        data: {
            title: title.trim(),
            subtitle: subtitle.trim(),
            logoAlt: logoAlt.trim(),
            buttonText: buttonText.trim(),
            buttonUrl: normalizedUrl,

            ...(isValidBannerId(videoId) && {
                videoId,
            }),

            ...(isValidBannerId(logoId) && {
                logoId,
            }),
        },
    };
};
