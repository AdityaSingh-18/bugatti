CREATE TABLE "media" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "media_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"file_name" varchar(255) NOT NULL,
	"mime_type" varchar(100) NOT NULL,
	"file_size" integer NOT NULL,
	"file_hash" varchar(64) NOT NULL,
	"data" "bytea" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "media_file_size_positive" CHECK ("media"."file_size" > 0),
	CONSTRAINT "media_file_size_matches_data" CHECK ("media"."file_size" = octet_length("media"."data")),
	CONSTRAINT "media_file_name_not_empty" CHECK (length(trim("media"."file_name")) > 0),
	CONSTRAINT "media_file_hash_valid" CHECK ("media"."file_hash" ~ '^[0-9a-f]{64}$')
);
--> statement-breakpoint
ALTER TABLE "cars" ADD COLUMN "image_id" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "cars" ADD COLUMN "logo_id" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "cars" ADD COLUMN "video_id" integer;--> statement-breakpoint
CREATE UNIQUE INDEX "media_file_hash_unique_idx" ON "media" USING btree ("file_hash");--> statement-breakpoint
ALTER TABLE "cars" ADD CONSTRAINT "cars_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cars" ADD CONSTRAINT "cars_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cars" ADD CONSTRAINT "cars_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "cars_image_id_idx" ON "cars" USING btree ("image_id");--> statement-breakpoint
CREATE INDEX "cars_logo_id_idx" ON "cars" USING btree ("logo_id");--> statement-breakpoint
CREATE INDEX "cars_video_id_idx" ON "cars" USING btree ("video_id");--> statement-breakpoint
ALTER TABLE "cars" DROP COLUMN "image_url";--> statement-breakpoint
ALTER TABLE "cars" DROP COLUMN "logo_url";--> statement-breakpoint
ALTER TABLE "cars" DROP COLUMN "video_url";