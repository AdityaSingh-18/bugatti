CREATE TYPE "public"."banner_type" AS ENUM('hero', 'feature');--> statement-breakpoint
CREATE TABLE "banner" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "banner_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"title" varchar(150) NOT NULL,
	"type" "banner_type" NOT NULL,
	"video_id" integer NOT NULL,
	"logo_id" integer NOT NULL,
	"logo_alt" varchar(255) NOT NULL,
	"subtitle" varchar(300) NOT NULL,
	"button_text" varchar(100) NOT NULL,
	"button_url" text,
	"is_published" boolean DEFAULT false NOT NULL,
	"display_order" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "banner_type_display_order_valid" CHECK (
                (
                    "banner"."type" = 'hero'
                    AND "banner"."display_order" = 0
                )
                OR
                (
                    "banner"."type" = 'feature'
                    AND "banner"."display_order" BETWEEN 1 AND 3
                )
            ),
	CONSTRAINT "banner_hero_always_published" CHECK (
                "banner"."type" <> 'hero'
                OR "banner"."is_published" = true
            ),
	CONSTRAINT "banner_title_not_empty" CHECK (length(trim("banner"."title")) > 0),
	CONSTRAINT "banner_logo_alt_not_empty" CHECK (length(trim("banner"."logo_alt")) > 0),
	CONSTRAINT "banner_subtitle_not_empty" CHECK (length(trim("banner"."subtitle")) > 0),
	CONSTRAINT "banner_button_text_not_empty" CHECK (length(trim("banner"."button_text")) > 0),
	CONSTRAINT "banner_button_url_not_empty" CHECK (
                "banner"."button_url" IS NULL
                OR length(trim("banner"."button_url")) > 0
            ),
	CONSTRAINT "banner_distinct_media" CHECK ("banner"."video_id" <> "banner"."logo_id")
);
--> statement-breakpoint
ALTER TABLE "banner" ADD CONSTRAINT "banner_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "banner" ADD CONSTRAINT "banner_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "banner_display_order_unique_idx" ON "banner" USING btree ("display_order");--> statement-breakpoint
CREATE INDEX "banner_video_id_idx" ON "banner" USING btree ("video_id");--> statement-breakpoint
CREATE INDEX "banner_logo_id_idx" ON "banner" USING btree ("logo_id");