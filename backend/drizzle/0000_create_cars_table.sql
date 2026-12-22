CREATE TABLE "cars" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "cars_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" varchar(150) NOT NULL,
	"image_url" text NOT NULL,
	"image_alt" text NOT NULL,
	"logo_url" text NOT NULL,
	"video_url" text,
	"description" text NOT NULL,
	"is_published" boolean DEFAULT false NOT NULL,
	"display_order" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "cars_display_order_positive" CHECK ("cars"."display_order" > 0),
	CONSTRAINT "cars_name_not_empty" CHECK (length(trim("cars"."name")) > 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX "cars_name_unique_idx" ON "cars" USING btree (lower(trim("name")));--> statement-breakpoint
CREATE INDEX "cars_published_order_idx" ON "cars" USING btree ("is_published","display_order");