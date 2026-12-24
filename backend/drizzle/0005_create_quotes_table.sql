CREATE TABLE "quotes" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "quotes_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"text" varchar(60) NOT NULL,
	"display_order" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "quotes_display_order_unique" UNIQUE("display_order") DEFERRABLE INITIALLY IMMEDIATE,
	CONSTRAINT "quotes_text_not_empty" CHECK ("quotes"."text" ~ '[^[:space:]]'),
	CONSTRAINT "quotes_display_order_positive" CHECK ("quotes"."display_order" > 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX "quotes_text_unique_idx" ON "quotes" USING btree (lower(trim("text")));