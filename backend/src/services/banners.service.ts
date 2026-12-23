import {
    and,
    asc,
    eq,
} from "drizzle-orm";

import { db } from "../db/index.js";

import {
    banner,
    type Banner,
} from "../db/schema/index.js";

type BannerScope = "public" | "admin";

// Format banner response
export const formatBanner = (
    record: Banner,
    scope: BannerScope
) => {
    const mediaPath = scope === "admin"
        ? "/api/admin/media"
        : "/api/media";

    const content = {
        id: record.id,
        type: record.type,
        video: `${mediaPath}/${record.videoId}`,
        logo: `${mediaPath}/${record.logoId}`,
        logoAlt: record.logoAlt,
        subtitle: record.subtitle,
        buttonText: record.buttonText,
        buttonUrl: record.buttonUrl,
        displayOrder: record.displayOrder,
    };

    if (scope === "admin") {
        return {
            ...content,
            title: record.title,
            videoId: record.videoId,
            logoId: record.logoId,
            isPublished: record.isPublished,
            createdAt: record.createdAt,
            updatedAt: record.updatedAt,
        };
    }

    return content;
};

// Get Hero Section
export const getHero = async (
    scope: BannerScope
) => {
    const [record] = await db
        .select()
        .from(banner)
        .where(
            and(
                eq(banner.type, "hero"),

                scope === "public"
                    ? eq(banner.isPublished, true)
                    : undefined
            )
        )
        .limit(1);

    if (!record) {
        return null;
    }

    return formatBanner(record, scope);
};

// Get Feature Sections
export const getFeatures = async (
    scope: BannerScope
) => {
    const records = await db
        .select()
        .from(banner)
        .where(
            and(
                eq(banner.type, "feature"),

                scope === "public"
                    ? eq(banner.isPublished, true)
                    : undefined
            )
        )
        .orderBy(
            asc(banner.displayOrder),
            asc(banner.id)
        );

    return records.map((record) =>
        formatBanner(record, scope)
    );
};
