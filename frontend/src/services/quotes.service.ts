import { api } from "../lib/api";

import {
    normalizeQuote,
    type AdminQuote,
    type Quote,
} from "../types/quote";

// Get public quotes
export const getPublicQuotes = async (
    signal?: AbortSignal
): Promise<Quote[]> => {
    const response = await api<Quote[]>(
        "/public/quotes",
        {
            method: "GET",
            signal,
        }
    );

    if (
        !Array.isArray(response.data) ||
        response.data.some(
            (quote) =>
                !quote ||
                !Number.isInteger(quote.id) ||
                typeof quote.text !== "string" ||
                !quote.text.trim() ||
                !Number.isInteger(quote.displayOrder)
        )
    ) {
        throw new Error("Invalid quotes response.");
    }

    return response.data;
};

// Get all admin quotes
export const getAdminQuotes = async (
    signal?: AbortSignal
): Promise<AdminQuote[]> => {
    const response = await api<AdminQuote[]>(
        "/admin/quotes",
        {
            method: "GET",
            signal,
        }
    );

    if (
        !Array.isArray(response.data) ||
        response.data.some(
            (quote) =>
                !quote ||
                !Number.isInteger(quote.id) ||
                typeof quote.text !== "string" ||
                !Number.isInteger(quote.displayOrder)
        )
    ) {
        throw new Error("Invalid quotes response.");
    }

    return response.data;
};

// Create quotes
export const createAdminQuotes = async (
    texts: string[]
): Promise<AdminQuote[]> => {
    const response = await api<AdminQuote[]>(
        "/admin/quotes",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                texts: texts.map(normalizeQuote),
            }),
        }
    );

    return response.data;
};

// Edit quote
export const updateAdminQuote = async (
    id: number,
    text: string
): Promise<AdminQuote> => {
    const response = await api<AdminQuote>(
        `/admin/quotes/${id}`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                text: normalizeQuote(text),
            }),
        }
    );

    return response.data;
};

// Delete quote
export const deleteAdminQuote = async (
    id: number
): Promise<AdminQuote[]> => {
    const response = await api<AdminQuote[]>(
        `/admin/quotes/${id}`,
        {
            method: "DELETE",
        }
    );

    return response.data;
};

// Reorder quotes
export const reorderAdminQuotes = async (
    quoteIds: number[],
    previousIds: number[]
): Promise<AdminQuote[]> => {
    const response = await api<AdminQuote[]>(
        "/admin/quotes/reorder",
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                quoteIds,
                previousIds,
            }),
        }
    );

    return response.data;
};
