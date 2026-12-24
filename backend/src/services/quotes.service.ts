import {
    asc,
    eq,
    sql,
} from "drizzle-orm";

import { db } from "../db/index.js";

import {
    withTransaction,
    type DatabaseTransaction,
} from "../db/transaction.js";

import {
    quotes,
    type Quote,
} from "../db/schema/index.js";

import { QuoteError } from "../validators/quote.validator.js";

const MIN_QUOTES = 2;

// Lock quote collection during management operations
const lockQuoteCollection = async (
    tx: DatabaseTransaction
) => {
    await tx.execute(
        sql`LOCK TABLE quotes IN SHARE ROW EXCLUSIVE MODE`
    );
};

// Get quotes within a transaction
const getQuoteCollection = async (
    tx: DatabaseTransaction
) => {
    return tx
        .select()
        .from(quotes)
        .orderBy(asc(quotes.displayOrder));
};

// Find existing quote
const findQuote = (
    collection: Quote[],
    id: number
) => {
    const quote = collection.find(
        (item) => item.id === id
    );

    if (!quote) {
        throw new QuoteError(
            "Quote not found.",
            404
        );
    }

    return quote;
};

// Update display positions
const applyQuoteOrder = async (
    tx: DatabaseTransaction,
    quoteIds: number[]
) => {
    await tx.execute(
        sql`
            SET CONSTRAINTS quotes_display_order_unique DEFERRED
        `
    );

    await tx.execute(
        sql`
            UPDATE quotes AS q
            SET
                display_order = positions.position::integer,
                updated_at = NOW()
            FROM jsonb_array_elements_text(
                ${JSON.stringify(quoteIds)}::jsonb
            ) WITH ORDINALITY AS positions(id, position)
            WHERE q.id = positions.id::integer
            AND q.display_order <> positions.position::integer
        `
    );
};

// Get public quotes
export const getPublicQuoteList = async () => {
    return db
        .select({
            id: quotes.id,
            text: quotes.text,
            displayOrder: quotes.displayOrder,
        })
        .from(quotes)
        .orderBy(asc(quotes.displayOrder));
};

// Get admin quotes
export const getAdminQuoteList = async () => {
    return db
        .select()
        .from(quotes)
        .orderBy(asc(quotes.displayOrder));
};

// Create quotes
export const createQuotes = async (
    texts: string[]
) => {
    return withTransaction(async (tx) => {
        await lockQuoteCollection(tx);

        const collection = await getQuoteCollection(tx);

        const isInitialSetup = collection.length === 0;

        if (
            isInitialSetup &&
            texts.length !== MIN_QUOTES
        ) {
            throw new QuoteError(
                "Create your first two quotes together.",
                409
            );
        }

        if (
            !isInitialSetup &&
            texts.length !== 1
        ) {
            throw new QuoteError(
                "Add one quote at a time.",
                409
            );
        }

        const lastPosition =
            collection.at(-1)?.displayOrder ?? 0;

        await tx
            .insert(quotes)
            .values(
                texts.map((text, index) => ({
                    text,
                    displayOrder: lastPosition + index + 1,
                }))
            );

        return getQuoteCollection(tx);
    });
};

// Edit quote
export const updateQuote = async (
    id: number,
    text: string
) => {
    return withTransaction(async (tx) => {
        await lockQuoteCollection(tx);

        const [updated] = await tx
            .update(quotes)
            .set({
                text,
                updatedAt: new Date(),
            })
            .where(eq(quotes.id, id))
            .returning();

        if (!updated) {
            throw new QuoteError(
                "Quote not found.",
                404
            );
        }

        return updated;
    });
};

// Delete quote
export const deleteQuote = async (
    id: number
) => {
    return withTransaction(async (tx) => {
        await lockQuoteCollection(tx);

        const collection = await getQuoteCollection(tx);

        findQuote(collection, id);

        if (collection.length <= MIN_QUOTES) {
            throw new QuoteError(
                "At least two quotes must remain.",
                409
            );
        }

        await tx
            .delete(quotes)
            .where(eq(quotes.id, id));

        const remainingIds = collection
            .filter((quote) => quote.id !== id)
            .map((quote) => quote.id);

        await applyQuoteOrder(tx, remainingIds);

        return getQuoteCollection(tx);
    });
};

// Reorder quotes
export const reorderQuotes = async (
    quoteIds: number[],
    previousIds: number[]
) => {
    return withTransaction(async (tx) => {
        await lockQuoteCollection(tx);

        const collection = await getQuoteCollection(tx);

        const currentIds = collection.map(
            (quote) => quote.id
        );

        // Prevent overwriting a newer display order
        if (
            currentIds.length !== previousIds.length ||
            currentIds.some(
                (id, index) => id !== previousIds[index]
            )
        ) {
            throw new QuoteError(
                "The quote collection changed. Refresh and try again.",
                409
            );
        }

        const currentIdSet = new Set(currentIds);

        if (
            quoteIds.length !== currentIds.length ||
            new Set(quoteIds).size !== currentIds.length ||
            !quoteIds.every((id) => currentIdSet.has(id))
        ) {
            throw new QuoteError(
                "Include every quote exactly once."
            );
        }

        const hasChanges = quoteIds.some(
            (id, index) => id !== currentIds[index]
        );

        if (hasChanges) {
            await applyQuoteOrder(tx, quoteIds);
        }

        return getQuoteCollection(tx);
    });
};
