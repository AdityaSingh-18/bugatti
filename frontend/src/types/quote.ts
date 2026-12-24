export type Quote = {
    id: number;
    text: string;
    displayOrder: number;
};

export type AdminQuote = Quote & {
    createdAt: string;
    updatedAt: string;
};

export type QuoteEditorState = {
    quote: AdminQuote | null;
};

export const MAX_QUOTE_LENGTH = 60;

export const MIN_QUOTES = 2;

// Normalize quote text
export const normalizeQuote = (text: string) => {
    return text.trim().normalize("NFC");
};

// Count Unicode characters consistently with the backend
export const quoteLength = (text: string) => {
    return Array.from(normalizeQuote(text)).length;
};
