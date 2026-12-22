export type CarInput = {
    name: string;
    text: string;
    imgAlt: string;
    imageId?: number;
    logoId?: number;
    videoId?: number | null;
};

type ValidationResult =
    | {
        success: true;
        data: CarInput;
    }
    | {
        success: false;
        message: string;
    };

export const isValidId = (
    value: unknown
): value is number => {
    return (
        typeof value === "number" &&
        Number.isSafeInteger(value) &&
        value > 0 &&
        value <= 2147483647
    );
};

export const validateCar = (
    body: unknown,
    mode: "create" | "update"
): ValidationResult => {
    if (
        !body ||
        typeof body !== "object" ||
        Array.isArray(body)
    ) {
        return {
            success: false,
            message: "Invalid car data.",
        };
    }

    const input = body as Record<string, unknown>;

    const {
        name,
        text,
        imgAlt,
        imageId,
        logoId,
        videoId,
    } = input;

    if (typeof name !== "string" || !name.trim()) {
        return {
            success: false,
            message: "Model name is required.",
        };
    }

    const normalizedName = name.trim().replace(/\s+/g, " ");

    if (normalizedName.length > 150) {
        return {
            success: false,
            message: "Model name cannot exceed 150 characters.",
        };
    }

    if (typeof text !== "string" || !text.trim()) {
        return {
            success: false,
            message: "Description is required.",
        };
    }

    if (typeof imgAlt !== "string" || !imgAlt.trim()) {
        return {
            success: false,
            message: "Image alt text is required.",
        };
    }

    if (
        (mode === "create" || imageId !== undefined) &&
        !isValidId(imageId)
    ) {
        return {
            success: false,
            message: "A valid car image is required.",
        };
    }

    if (
        (mode === "create" || logoId !== undefined) &&
        !isValidId(logoId)
    ) {
        return {
            success: false,
            message: "A valid model logo is required.",
        };
    }

    if (
        videoId !== undefined &&
        videoId !== null &&
        !isValidId(videoId)
    ) {
        return {
            success: false,
            message: "Invalid video ID.",
        };
    }

    return {
        success: true,
        data: {
            name: normalizedName,
            text: text.trim(),
            imgAlt: imgAlt.trim(),

            ...(isValidId(imageId) && { imageId }),
            ...(isValidId(logoId) && { logoId }),

            ...(videoId === null || isValidId(videoId)
                ? { videoId }
                : {}),
        },
    };
};
