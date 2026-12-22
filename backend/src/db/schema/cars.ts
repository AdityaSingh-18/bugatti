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

export const cars = pgTable(
    "cars",
    {
        id: integer("id")
            .primaryKey()
            .generatedAlwaysAsIdentity(),

        name: varchar("name", { length: 150 })
            .notNull(),

        img: text("image_url")
            .notNull(),

        imgAlt: text("image_alt")
            .notNull(),

        logo: text("logo_url")
            .notNull(),

        video: text("video_url"),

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
