import { sql } from "drizzle-orm";

import {
    pgTable,
    pgEnum,
    integer,
    varchar,
    text,
    boolean,
    timestamp,
    check,
    uniqueIndex,
    index,
} from "drizzle-orm/pg-core";

import { media } from "./media.js";

export const bannerTypeEnum = pgEnum("banner_type", [
    "hero",
    "feature",
]);

export const banner = pgTable(
    "banner",
    {
        id: integer("id")
            .primaryKey()
            .generatedAlwaysAsIdentity(),

        title: varchar("title", {
            length: 150,
        }).notNull(),

        type: bannerTypeEnum("type")
            .notNull(),

        videoId: integer("video_id")
            .notNull()
            .references(() => media.id, {
                onDelete: "restrict",
            }),

        logoId: integer("logo_id")
            .notNull()
            .references(() => media.id, {
                onDelete: "restrict",
            }),

        logoAlt: varchar("logo_alt", {
            length: 255,
        }).notNull(),

        subtitle: varchar("subtitle", {
            length: 300,
        }).notNull(),

        buttonText: varchar("button_text", {
            length: 100,
        }).notNull(),

        buttonUrl: text("button_url"),

        isPublished: boolean("is_published")
            .notNull()
            .default(false),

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
        // Only one banner per display position

        uniqueIndex("banner_display_order_unique_idx")
            .on(table.displayOrder),

        // Media indexes

        index("banner_video_id_idx")
            .on(table.videoId),

        index("banner_logo_id_idx")
            .on(table.logoId),

        // Hero must occupy position zero

        // Features must occupy positions one to three

        check(
            "banner_type_display_order_valid",
            sql`
                (
                    ${table.type} = 'hero'
                    AND ${table.displayOrder} = 0
                )
                OR
                (
                    ${table.type} = 'feature'
                    AND ${table.displayOrder} BETWEEN 1 AND 3
                )
            `
        ),

        // Hero must always be published

        check(
            "banner_hero_always_published",
            sql`
                ${table.type} <> 'hero'
                OR ${table.isPublished} = true
            `
        ),

        // Banner title validation

        check(
            "banner_title_not_empty",
            sql`length(trim(${table.title})) > 0`
        ),

        // Logo alt validation

        check(
            "banner_logo_alt_not_empty",
            sql`length(trim(${table.logoAlt})) > 0`
        ),

        // Subtitle validation

        check(
            "banner_subtitle_not_empty",
            sql`length(trim(${table.subtitle})) > 0`
        ),

        // Button text validation

        check(
            "banner_button_text_not_empty",
            sql`length(trim(${table.buttonText})) > 0`
        ),

        // Optional button URL validation

        check(
            "banner_button_url_not_empty",
            sql`
                ${table.buttonUrl} IS NULL
                OR length(trim(${table.buttonUrl})) > 0
            `
        ),

        // Video and logo must reference different media

        check(
            "banner_distinct_media",
            sql`${table.videoId} <> ${table.logoId}`
        ),
    ]
);

export type Banner = typeof banner.$inferSelect;

export type NewBanner = typeof banner.$inferInsert;

export type BannerType = Banner["type"];
