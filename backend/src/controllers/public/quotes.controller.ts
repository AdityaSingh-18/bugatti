import type {
    FastifyRequest,
    FastifyReply,
} from "fastify";

import { getPublicQuoteList } from "../../services/quotes.service.js";

// Get homepage quotes
export const getPublicQuotes = async (
    _request: FastifyRequest,
    reply: FastifyReply
) => {
    const quotes = await getPublicQuoteList();

    return reply.code(200).send({
        success: true,
        data: quotes,
        count: quotes.length,
    });
};
