// Quote operation error
export class QuoteError extends Error {
    readonly statusCode: number;

    constructor(message: string, statusCode = 400) {
        super(message);

        this.name = "QuoteError";
        this.statusCode = statusCode;
    }
}

// Validate PostgreSQL integer ID
const validId = (
    id: unknown
): id is number => {
    return (
        typeof id === "number" &&
        Number.isInteger(id) &&
        id > 0 &&
        id <= 2147483647
    );
};

// Parse quote ID
export const parseQuoteId = (
    value: string
) => {
    const id = Number(value);

    if (!/^[1-9]\d*$/.test(value) || !validId(id)) {
        throw new QuoteError("Invalid quote ID.");
    }

    return id;
};

// Validate request fields
const fields = (
    body: unknown,
    keys: string[]
) => {
    if (
        !body ||
        typeof body !== "object" ||
        Array.isArray(body) ||
        Object.keys(body).length !== keys.length ||
        !keys.every((key) => Object.hasOwn(body, key))
    ) {
        throw new QuoteError("Invalid request fields.");
    }

    return body as Record<string, unknown>;
};

// Validate quote text
const readText = (
    value: unknown
) => {
    if (
        typeof value !== "string" ||
        !value.trim()
    ) {
        throw new QuoteError("Quote text is required.");
    }

    const text = value.trim().normalize("NFC");

    if (
        Array.from(text).length > 60 ||
        /[\u0000\r\n]/u.test(text)
    ) {
        throw new QuoteError(
            "Use a single line of up to 60 characters."
        );
    }

    return text;
};

// Validate quote creation
export const parseCreateQuotes = (
    body: unknown
) => {
    const { texts } = fields(body, ["texts"]);

    if (
        !Array.isArray(texts) ||
        texts.length < 1 ||
        texts.length > 2
    ) {
        throw new QuoteError(
            "Send one quote or the initial pair."
        );
    }

    return texts.map(readText);
};

// Validate quote editing
export const parseEditQuote = (
    body: unknown
) => {
    return readText(
        fields(body, ["text"]).text
    );
};

// Validate quote ID collection
const readIds = (
    value: unknown
): number[] => {
    if (
        !Array.isArray(value) ||
        value.length < 2 ||
        !value.every(validId) ||
        new Set(value).size !== value.length
    ) {
        throw new QuoteError(
            "Each quote ID must appear exactly once."
        );
    }

    return value;
};

// Validate quote reordering
export const parseQuoteOrder = (
    body: unknown
) => {
    const input = fields(
        body,
        ["quoteIds", "previousIds"]
    );

    const quoteIds = readIds(input.quoteIds);

    const previousIds = readIds(input.previousIds);

    const original = new Set(previousIds);

    if (
        quoteIds.length !== previousIds.length ||
        !quoteIds.every((id) => original.has(id))
    ) {
        throw new QuoteError(
            "Both orders must contain the same quotes."
        );
    }

    return {
        quoteIds,
        previousIds,
    };
};
