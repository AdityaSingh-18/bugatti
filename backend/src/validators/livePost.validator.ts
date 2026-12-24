export type LivePostInput = {
    imageId: number;
    imageAlt: string;
    likeCount: number;
    commentCount: number;
};

const MAX_INTEGER = 2147483647;

const MAX_IMAGE_ALT_LENGTH = 255;

const allowedFields = new Set([
    "imageId",
    "imageAlt",
    "likeCount",
    "commentCount",
]);

// Live Post error
export class LivePostError extends Error {
    readonly statusCode: number;

    constructor(message: string, statusCode = 400) {
        super(message);

        this.name = "LivePostError";
        this.statusCode = statusCode;
    }
}

// Parse Live Post ID
export const parseLivePostId = (value: string) => {
    const id = Number(value);

    if (
        !/^[1-9]\d*$/.test(value) ||
        !Number.isSafeInteger(id) ||
        id > MAX_INTEGER
    ) {
        throw new LivePostError(
            "Invalid Live Post ID."
        );
    }

    return id;
};

// Validate request body
const readBody = (value: unknown) => {
    if (
        typeof value !== "object" ||
        value === null ||
        Array.isArray(value)
    ) {
        throw new LivePostError(
            "Invalid Live Post data."
        );
    }

    const body = value as Record<string, unknown>;
    if (
        Object.keys(body).some(
            (key) => !allowedFields.has(key)
        )
    ) {
        throw new LivePostError(
            "Unexpected Live Post fields."
        );
    }

    return body;
};

// Validate image ID
const readImageId = (value: unknown) => {
    if (
        typeof value !== "number" ||
        !Number.isSafeInteger(value) ||
        value < 1 ||
        value > MAX_INTEGER
    ) {
        throw new LivePostError(
            "A valid image is required."
        );
    }

    return value;
};

// Validate image alternative text
const readImageAlt = (value: unknown) => {
    if (typeof value !== "string") {
        throw new LivePostError(
            "Image alternative text is required."
        );
    }

    const text = value.trim().normalize("NFC");
    if (!text) {
        throw new LivePostError(
            "Image alternative text is required."
        );
    }

    if (Array.from(text).length > MAX_IMAGE_ALT_LENGTH) {
        throw new LivePostError(
            `Image alternative text cannot exceed ${MAX_IMAGE_ALT_LENGTH} characters.`
        );
    }

    if (text.includes("\u0000")) {
        throw new LivePostError(
            "Image alternative text contains an invalid character."
        );
    }

    return text;
};

// Validate likes and comments
const readEngagementCount = (
    value: unknown,
    field: string
) => {
    if (
        typeof value !== "number" ||
        !Number.isSafeInteger(value) ||
        value < 0 ||
        value > MAX_INTEGER
    ) {
        throw new LivePostError(
            `${field} must be a whole number between 0 and ${MAX_INTEGER}.`
        );
    }

    return value;
};

// Parse Live Post creation request
export const parseCreateLivePost = (
    value: unknown
): LivePostInput => {
    const body = readBody(value);

    return {
        imageId: readImageId(body.imageId),
        imageAlt: readImageAlt(body.imageAlt),

        likeCount: body.likeCount === undefined
            ? 0
            : readEngagementCount(
                body.likeCount,
                "Like count"
            ),

        commentCount: body.commentCount === undefined
            ? 0
            : readEngagementCount(
                body.commentCount,
                "Comment count"
            ),
    };
};

// Parse Live Post update request
export const parseUpdateLivePost = (
    value: unknown
): Partial<LivePostInput> => {
    const body = readBody(value);
    if (Object.keys(body).length === 0) {
        throw new LivePostError(
            "At least one field is required."
        );
    }

    const updates: Partial<LivePostInput> = {};
    if (Object.hasOwn(body, "imageId")) {
        updates.imageId = readImageId(body.imageId);
    }

    if (Object.hasOwn(body, "imageAlt")) {
        updates.imageAlt = readImageAlt(body.imageAlt);
    }

    if (Object.hasOwn(body, "likeCount")) {
        updates.likeCount = readEngagementCount(
            body.likeCount,
            "Like count"
        );
    }

    if (Object.hasOwn(body, "commentCount")) {
        updates.commentCount = readEngagementCount(
            body.commentCount,
            "Comment count"
        );
    }

    return updates;
};

export type LivePostOrderInput = {
    postIds: number[];
    previousIds: number[];
};

// Validate Live Post action body
const readActionBody = (
    value: unknown,
    fields: string[]
) => {
    if (
        typeof value !== "object" ||
        value === null ||
        Array.isArray(value)
    ) {
        throw new LivePostError(
            "Invalid Live Post request."
        );
    }

    const body = value as Record<string, unknown>;
    if (
        Object.keys(body).some(
            (key) => !fields.includes(key)
        )
    ) {
        throw new LivePostError(
            "Unexpected Live Post fields."
        );
    }

    return body;
};

// Parse publication status
export const parseLivePostPublication = (
    value: unknown
) => {
    const body = readActionBody(
        value,
        ["isPublished"]
    );

    if (typeof body.isPublished !== "boolean") {
        throw new LivePostError(
            "A valid publication status is required."
        );
    }

    return body.isPublished;
};

// Validate Live Post order IDs
const readPostIds = (value: unknown): number[] => {
    if (
        !Array.isArray(value) ||
        value.length === 0 ||
        value.some(
            (id) =>
                typeof id !== "number" ||
                !Number.isSafeInteger(id) ||
                id < 1 ||
                id > MAX_INTEGER
        )
    ) {
        throw new LivePostError(
            "Invalid Live Post order."
        );
    }

    if (new Set(value).size !== value.length) {
        throw new LivePostError(
            "Duplicate Live Post IDs are not allowed."
        );
    }

    return value;
};

// Parse Live Post reorder request
export const parseLivePostOrder = (
    value: unknown
): LivePostOrderInput => {
    const body = readActionBody(
        value,
        ["postIds", "previousIds"]
    );

    const postIds = readPostIds(body.postIds);
    const previousIds = readPostIds(body.previousIds);
    const originalIds = new Set(previousIds);

    if (
        postIds.length !== previousIds.length ||
        !postIds.every((id) => originalIds.has(id))
    ) {
        throw new LivePostError(
            "Both orders must contain the same Live Posts."
        );
    }

    return {
        postIds,
        previousIds,
    };
};
