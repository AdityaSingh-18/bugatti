import type {
    FastifyRequest,
    FastifyReply,
} from "fastify";

import {
    getAdminQuoteList,
    createQuotes,
    updateQuote,
    deleteQuote,
    reorderQuotes,
} from "../../services/quotes.service.js";

import {
    QuoteError,
    parseQuoteId,
    parseCreateQuotes,
    parseEditQuote,
    parseQuoteOrder,
} from "../../validators/quote.validator.js";

type QuoteParams = {
    id: string;
};

// Handle quote operation errors
const handleQuoteError = (
    error: unknown,
    request: FastifyRequest,
    reply: FastifyReply
) => {
    if (error instanceof QuoteError) {
        return reply.code(error.statusCode).send({
            success: false,
            message: error.message,
        });
    }

    const databaseError = error as {
        code?: string;
        constraint?: string;
        cause?: {
            code?: string;
            constraint?: string;
        };
    } | null;

    const code =
        databaseError?.cause?.code ??
        databaseError?.code;

    const constraint =
        databaseError?.cause?.constraint ??
        databaseError?.constraint;

    if (code === "23505") {
        return reply.code(409).send({
            success: false,
            message: constraint === "quotes_text_unique_idx"
                ? "This quote already exists."
                : "The quote collection changed. Refresh and try again.",
        });
    }

    request.log.error(
        { err: error },
        "Quote operation failed"
    );

    return reply.code(500).send({
        success: false,
        message: "Unable to complete the quote operation.",
    });
};

// Get all quotes
export const getAdminQuotes = async (
    _request: FastifyRequest,
    reply: FastifyReply
) => {
    const quotes = await getAdminQuoteList();

    return reply
        .code(200)
        .header("Cache-Control", "private, no-store")
        .send({
            success: true,
            data: quotes,
            count: quotes.length,
        });
};

// Create quotes
export const createAdminQuotes = async (
    request: FastifyRequest,
    reply: FastifyReply
) => {
    try {
        const texts = parseCreateQuotes(request.body);
        const quotes = await createQuotes(texts);

        return reply
            .code(201)
            .header("Cache-Control", "private, no-store")
            .send({
                success: true,
                data: quotes,
                count: quotes.length,
            });
    } catch (error) {
        return handleQuoteError(
            error,
            request,
            reply
        );
    }
};

// Edit quote
export const updateAdminQuote = async (
    request: FastifyRequest<{
        Params: QuoteParams;
    }>,
    reply: FastifyReply
) => {
    try {
        const id = parseQuoteId(request.params.id);
        const text = parseEditQuote(request.body);
        const quote = await updateQuote(id, text);

        return reply
            .code(200)
            .header("Cache-Control", "private, no-store")
            .send({
                success: true,
                data: quote,
            });
    } catch (error) {
        return handleQuoteError(
            error,
            request,
            reply
        );
    }
};

// Delete quote
export const deleteAdminQuote = async (
    request: FastifyRequest<{
        Params: QuoteParams;
    }>,
    reply: FastifyReply
) => {
    try {
        const id = parseQuoteId(request.params.id);
        const quotes = await deleteQuote(id);

        return reply
            .code(200)
            .header("Cache-Control", "private, no-store")
            .send({
                success: true,
                data: quotes,
                count: quotes.length,
            });
    } catch (error) {
        return handleQuoteError(
            error,
            request,
            reply
        );
    }
};

// Reorder quotes
export const reorderAdminQuotes = async (
    request: FastifyRequest,
    reply: FastifyReply
) => {
    try {
        const {
            quoteIds,
            previousIds,
        } = parseQuoteOrder(request.body);

        const quotes = await reorderQuotes(
            quoteIds,
            previousIds
        );

        return reply
            .code(200)
            .header("Cache-Control", "private, no-store")
            .send({
                success: true,
                data: quotes,
                count: quotes.length,
            });
    } catch (error) {
        return handleQuoteError(
            error,
            request,
            reply
        );
    }
};
