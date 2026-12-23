import { sql } from "drizzle-orm";

import {
    pgTable,
    integer,
    varchar,
    text,
    boolean,
    timestamp,
    check,
    unique,
    index,
} from "drizzle-orm/pg-core";

import { media } from "./media.ts";

export const brandStories = pgTable(
    "brand_stories",
    {
        id: integer("id")
            .primaryKey()
            .generatedAlwaysAsIdentity(),

        title: varchar("title", {
            length: 150,
        }).notNull(),

        imageId: integer("image_id")
            .notNull()
            .references(() => media.id, {
                onDelete: "restrict",
            }),

        imageAlt: text("image_alt")
            .notNull(),

        buttonText: varchar("button_text", {
            length: 80,
        })
            .notNull()
            .default("Learn More"),

        buttonUrl: text("button_url"),

        isPublished: boolean("is_published")
            .notNull()
            .default(false),

        displayOrder: integer("display_order"),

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
        // Unique published display positions
        unique("brand_stories_display_order_unique")
            .on(table.displayOrder),

        // Media reference index
        index("brand_stories_image_id_idx")
            .on(table.imageId),

        // Title validation
        check(
            "brand_stories_title_not_empty",
            sql`length(trim(${table.title})) > 0`
        ),

        // Image alt validation
        check(
            "brand_stories_image_alt_not_empty",
            sql`length(trim(${table.imageAlt})) > 0`
        ),

        // Button text validation
        check(
            "brand_stories_button_text_not_empty",
            sql`length(trim(${table.buttonText})) > 0`
        ),

        // Optional button URL validation
        check(
            "brand_stories_button_url_valid",
            sql`
                ${table.buttonUrl} IS NULL
                OR length(trim(${table.buttonUrl})) > 0
            `
        ),

        // Published stories must occupy positions 1 to 3
        // Draft stories must have no display position
        check(
            "brand_stories_publication_order_valid",
            sql`
                (
                    ${table.isPublished} = true
                    AND ${table.displayOrder} IS NOT NULL
                    AND ${table.displayOrder} BETWEEN 1 AND 3
                )
                OR
                (
                    ${table.isPublished} = false
                    AND ${table.displayOrder} IS NULL
                )
            `
        ),
    ]
);

export type BrandStory = typeof brandStories.$inferSelect;

export type NewBrandStory = typeof brandStories.$inferInsert;
