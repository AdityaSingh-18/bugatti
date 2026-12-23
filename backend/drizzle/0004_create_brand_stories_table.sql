CREATE TABLE "brand_stories" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "brand_stories_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"title" varchar(150) NOT NULL,
	"image_id" integer NOT NULL,
	"image_alt" text NOT NULL,
	"button_text" varchar(80) DEFAULT 'Learn More' NOT NULL,
	"button_url" text,
	"is_published" boolean DEFAULT false NOT NULL,
	"display_order" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "brand_stories_display_order_unique" UNIQUE("display_order") DEFERRABLE INITIALLY IMMEDIATE,
	CONSTRAINT "brand_stories_title_not_empty" CHECK (length(trim("brand_stories"."title")) > 0),
	CONSTRAINT "brand_stories_image_alt_not_empty" CHECK (length(trim("brand_stories"."image_alt")) > 0),
	CONSTRAINT "brand_stories_button_text_not_empty" CHECK (length(trim("brand_stories"."button_text")) > 0),
	CONSTRAINT "brand_stories_button_url_valid" CHECK (
                "brand_stories"."button_url" IS NULL
                OR length(trim("brand_stories"."button_url")) > 0
            ),
	CONSTRAINT "brand_stories_publication_order_valid" CHECK (
                (
                    "brand_stories"."is_published" = true
                    AND "brand_stories"."display_order" IS NOT NULL
                    AND "brand_stories"."display_order" BETWEEN 1 AND 3
                )
                OR
                (
                    "brand_stories"."is_published" = false
                    AND "brand_stories"."display_order" IS NULL
                )
            )
);
--> statement-breakpoint
ALTER TABLE "brand_stories" ADD CONSTRAINT "brand_stories_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "brand_stories_image_id_idx" ON "brand_stories" USING btree ("image_id");