DROP INDEX "banner_display_order_unique_idx";--> statement-breakpoint
ALTER TABLE "banner" ADD CONSTRAINT "banner_display_order_unique" UNIQUE("display_order");