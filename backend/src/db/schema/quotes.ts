import { sql } from "drizzle-orm";

import {
    pgTable,
    integer,
    varchar,
    timestamp,
    check,
    unique,
    uniqueIndex,
} from "drizzle-orm/pg-core";

export const quotes = pgTable(
    "quotes",
    {
        id: integer("id")
            .primaryKey()
            .generatedAlwaysAsIdentity(),

        text: varchar("text", {
            length: 60,
        }).notNull(),

        displayOrder: integer("display_order")
            .notNull(),

        createdAt: timestamp("created_at", {
            withTimezone: true,
        })
            .notNull()
            .defaultNow(),

        updatedAt: timestamp("updated_at", {
            withTimezone: true,
        })
            .notNull()
            .defaultNow()
            .$onUpdate(() => new Date()),
    },
    (table) => [
        // Prevent duplicate quotes
        uniqueIndex("quotes_text_unique_idx")
            .on(sql`lower(trim(${table.text}))`),

        // Unique display positions
        unique("quotes_display_order_unique")
            .on(table.displayOrder),

        // Prevent empty quotes
        check(
            "quotes_text_not_empty",
            sql`${table.text} ~ '[^[:space:]]'`
        ),

        // Display order must be positive
        check(
            "quotes_display_order_positive",
            sql`${table.displayOrder} > 0`
        ),
    ]
);

export type Quote = typeof quotes.$inferSelect;

export type NewQuote = typeof quotes.$inferInsert;