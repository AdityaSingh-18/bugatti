CREATE TABLE "live_posts" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "live_posts_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"image_id" integer NOT NULL,
	"image_alt" varchar(255) NOT NULL,
	"like_count" integer DEFAULT 0 NOT NULL,
	"comment_count" integer DEFAULT 0 NOT NULL,
	"is_published" boolean DEFAULT false NOT NULL,
	"display_order" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "live_posts_display_order_unique" UNIQUE("display_order"),
	CONSTRAINT "live_posts_image_alt_not_empty" CHECK (length(trim("live_posts"."image_alt")) > 0),
	CONSTRAINT "live_posts_like_count_non_negative" CHECK ("live_posts"."like_count" >= 0),
	CONSTRAINT "live_posts_comment_count_non_negative" CHECK ("live_posts"."comment_count" >= 0),
	CONSTRAINT "live_posts_publication_order_valid" CHECK (
                (
                    "live_posts"."is_published" = true
                    AND "live_posts"."display_order" IS NOT NULL
                    AND "live_posts"."display_order" > 0
                )
                OR
                (
                    "live_posts"."is_published" = false
                    AND "live_posts"."display_order" IS NULL
                )
            )
);
--> statement-breakpoint
ALTER TABLE "live_posts" ADD CONSTRAINT "live_posts_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "live_posts_image_id_idx" ON "live_posts" USING btree ("image_id");