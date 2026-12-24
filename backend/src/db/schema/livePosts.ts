import { sql } from "drizzle-orm";

import {
    pgTable,
    integer,
    varchar,
    boolean,
    timestamp,
    index,
    unique,
    check,
} from "drizzle-orm/pg-core";

import { media } from "./media.ts";

export const livePosts = pgTable(
    "live_posts",
    {
        id: integer("id")
            .primaryKey()
            .generatedAlwaysAsIdentity(),

        imageId: integer("image_id")
            .notNull()
            .references(
                () => media.id,
                {
                    onDelete: "restrict",
                }
            ),

        imageAlt: varchar("image_alt", {
            length: 255,
        }).notNull(),

        likeCount: integer("like_count")
            .notNull()
            .default(0),

        commentCount: integer("comment_count")
            .notNull()
            .default(0),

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
            .defaultNow(),
    },
    (table) => [
        index("live_posts_image_id_idx")
            .on(table.imageId),

        unique("live_posts_display_order_unique")
            .on(table.displayOrder),

        check(
            "live_posts_image_alt_not_empty",
            sql`length(trim(${table.imageAlt})) > 0`
        ),

        check(
            "live_posts_like_count_non_negative",
            sql`${table.likeCount} >= 0`
        ),

        check(
            "live_posts_comment_count_non_negative",
            sql`${table.commentCount} >= 0`
        ),

        check(
            "live_posts_publication_order_valid",
            sql`
                (
                    ${table.isPublished} = true
                    AND ${table.displayOrder} IS NOT NULL
                    AND ${table.displayOrder} > 0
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

export type LivePost = typeof livePosts.$inferSelect;

export type NewLivePost = typeof livePosts.$inferInsert;