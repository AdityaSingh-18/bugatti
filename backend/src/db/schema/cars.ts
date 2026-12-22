import { sql } from "drizzle-orm";

import {
    pgTable,
    integer,
    varchar,
    text,
    boolean,
    timestamp,
    check,
    uniqueIndex,
    index,
} from "drizzle-orm/pg-core";

import { media } from "./media.ts";

export const cars = pgTable(
    "cars",
    {
        id: integer("id")
            .primaryKey()
            .generatedAlwaysAsIdentity(),

        name: varchar("name", {
            length: 150,
        }).notNull(),

        imageId: integer("image_id")
            .notNull()
            .references(() => media.id, {
                onDelete: "restrict",
            }),

        imgAlt: text("image_alt")
            .notNull(),

        logoId: integer("logo_id")
            .notNull()
            .references(() => media.id, {
                onDelete: "restrict",
            }),

        videoId: integer("video_id")
            .references(() => media.id, {
                onDelete: "restrict",
            }),

        text: text("description")
            .notNull(),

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
        uniqueIndex("cars_name_unique_idx")
            .on(sql`lower(trim(${table.name}))`),

        index("cars_published_order_idx")
            .on(table.isPublished, table.displayOrder),

        index("cars_image_id_idx")
            .on(table.imageId),

        index("cars_logo_id_idx")
            .on(table.logoId),

        index("cars_video_id_idx")
            .on(table.videoId),

        check(
            "cars_display_order_positive",
            sql`${table.displayOrder} > 0`
        ),

        check(
            "cars_name_not_empty",
            sql`length(trim(${table.name})) > 0`
        ),
    ]
);

export type Car = typeof cars.$inferSelect;

export type NewCar = typeof cars.$inferInsert;
