-- Allow temporary display order conflicts during feature reordering
ALTER TABLE "public"."banner"
    DROP CONSTRAINT "banner_display_order_unique",
    ADD CONSTRAINT "banner_display_order_unique"
        UNIQUE ("display_order")
        DEFERRABLE INITIALLY IMMEDIATE;