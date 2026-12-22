import { sql } from "drizzle-orm";

import {
    pgTable,
    integer,
    varchar,
    timestamp,
    customType,
    check,
    uniqueIndex,
} from "drizzle-orm/pg-core";

const bytea = customType<{
    data: Buffer;
    driverData: string;
}>({
    dataType() {
        return "bytea";
    },

    toDriver(value) {
        return `\\x${value.toString("hex")}`;
    },

    fromDriver(value) {
        if (Buffer.isBuffer(value)) {
            return value;
        }

        return Buffer.from(value.slice(2), "hex");
    },
});

export const media = pgTable(
    "media",
    {
        id: integer("id")
            .primaryKey()
            .generatedAlwaysAsIdentity(),

        fileName: varchar("file_name", {
            length: 255,
        }).notNull(),

        mimeType: varchar("mime_type", {
            length: 100,
        }).notNull(),

        fileSize: integer("file_size")
            .notNull(),

        fileHash: varchar("file_hash", {
            length: 64,
        }).notNull(),

        data: bytea("data")
            .notNull(),

        createdAt: timestamp("created_at", {
            withTimezone: true,
        })
            .notNull()
            .defaultNow(),
    },
    (table) => [
        uniqueIndex("media_file_hash_unique_idx")
            .on(table.fileHash),

        check(
            "media_file_size_positive",
            sql`${table.fileSize} > 0`
        ),

        check(
            "media_file_size_matches_data",
            sql`${table.fileSize} = octet_length(${table.data})`
        ),

        check(
            "media_file_name_not_empty",
            sql`length(trim(${table.fileName})) > 0`
        ),

        check(
            "media_file_hash_valid",
            sql`${table.fileHash} ~ '^[0-9a-f]{64}$'`
        ),
    ]
);

export type Media = typeof media.$inferSelect;

export type NewMedia = typeof media.$inferInsert;
