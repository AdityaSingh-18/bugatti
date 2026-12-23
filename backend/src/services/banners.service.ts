import {
    and,
    asc,
    eq,
    inArray,
    sql,
} from "drizzle-orm";

import { db } from "../db/index.js";

import {
    withTransaction,
    type DatabaseTransaction,
} from "../db/transaction.js";

import {
    banner,
    media,
    type Banner,
} from "../db/schema/index.js";

import type {
    BannerInput,
} from "../validators/banner.validator.js";

type BannerScope = "public" | "admin";

const MAX_FEATURE_SECTIONS = 3;

const allowedLogoTypes = new Set([
    "image/avif",
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/svg+xml",
]);

const allowedVideoTypes = new Set([
    "video/mp4",
    "video/webm",
]);

// Banner service error
export class BannerServiceError extends Error {
    statusCode: number;

    constructor(message: string, statusCode: number) {
        super(message);

        this.name = "BannerServiceError";
        this.statusCode = statusCode;
    }
}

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

// Lock banner collection during management operations
const lockBannerCollection = async (
    tx: DatabaseTransaction
) => {
    await tx.execute(
        sql`LOCK TABLE banner IN SHARE ROW EXCLUSIVE MODE`
    );
};

// Validate banner media
const validateBannerMedia = async (
    tx: DatabaseTransaction,
    videoId: number,
    logoId: number
) => {
    if (videoId === logoId) {
        throw new BannerServiceError(
            "Video and logo must be different media files.",
            400
        );
    }

    const records = await tx
        .select({
            id: media.id,
            mimeType: media.mimeType,
        })
        .from(media)
        .where(
            inArray(media.id, [videoId, logoId])
        );

    const mediaTypes = new Map(
        records.map((file) => [
            file.id,
            file.mimeType,
        ])
    );

    const videoType = mediaTypes.get(videoId);
    const logoType = mediaTypes.get(logoId);

    if (!videoType || !allowedVideoTypes.has(videoType)) {
        throw new BannerServiceError(
            "Please select a valid MP4 or WebM background video.",
            400
        );
    }

    if (!logoType || !allowedLogoTypes.has(logoType)) {
        throw new BannerServiceError(
            "Please select a valid banner logo.",
            400
        );
    }
};

// Prepare banner content
const prepareBannerContent = async (
    tx: DatabaseTransaction,
    input: BannerInput,
    existing?: Banner
) => {
    const videoId = input.videoId ?? existing?.videoId;
    const logoId = input.logoId ?? existing?.logoId;

    if (videoId === undefined) {
        throw new BannerServiceError(
            "Background video is required.",
            400
        );
    }

    if (logoId === undefined) {
        throw new BannerServiceError(
            "Banner logo is required.",
            400
        );
    }

    await validateBannerMedia(
        tx,
        videoId,
        logoId
    );

    return {
        title: input.title,
        subtitle: input.subtitle,
        logoAlt: input.logoAlt,
        buttonText: input.buttonText,
        buttonUrl: input.buttonUrl,
        videoId,
        logoId,
    };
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

// Create or update Hero Section
export const saveHero = async (
    input: BannerInput,
    preserveButtonUrl = false
) => {
    return withTransaction(async (tx) => {
        await lockBannerCollection(tx);

        const [existingHero] = await tx
            .select()
            .from(banner)
            .where(eq(banner.type, "hero"))
            .limit(1);

        const content = await prepareBannerContent(
            tx,
            input,
            existingHero
        );

        if (existingHero) {
            const [updatedHero] = await tx
                .update(banner)
                .set({
                    ...content,

                    buttonUrl: preserveButtonUrl
                        ? existingHero.buttonUrl
                        : content.buttonUrl,

                    isPublished: true,
                    displayOrder: 0,
                    updatedAt: new Date(),
                })
                .where(
                    and(
                        eq(banner.id, existingHero.id),
                        eq(banner.type, "hero")
                    )
                )
                .returning();

            if (!updatedHero) {
                throw new BannerServiceError(
                    "Unable to update Hero Section.",
                    500
                );
            }

            return {
                created: false,
                banner: formatBanner(updatedHero, "admin"),
            };
        }

        const [createdHero] = await tx
            .insert(banner)
            .values({
                ...content,
                type: "hero",
                displayOrder: 0,
                isPublished: true,
            })
            .returning();

        if (!createdHero) {
            throw new BannerServiceError(
                "Unable to create Hero Section.",
                500
            );
        }

        return {
            created: true,
            banner: formatBanner(createdHero, "admin"),
        };
    });
};

// Create Feature Section
export const createFeature = async (
    input: BannerInput
) => {
    return withTransaction(async (tx) => {
        await lockBannerCollection(tx);

        const existingFeatures = await tx
            .select({
                id: banner.id,
                displayOrder: banner.displayOrder,
                isPublished: banner.isPublished,
            })
            .from(banner)
            .where(eq(banner.type, "feature"))
            .orderBy(asc(banner.displayOrder));

        if (existingFeatures.length >= MAX_FEATURE_SECTIONS) {
            throw new BannerServiceError(
                "You can create a maximum of three Feature Sections.",
                409
            );
        }

        const content = await prepareBannerContent(
            tx,
            input
        );

        const occupiedPositions = new Set(
            existingFeatures.map((item) => item.displayOrder)
        );

        const nextPosition = [1, 2, 3].find(
            (position) => !occupiedPositions.has(position)
        );

        if (nextPosition === undefined) {
            throw new BannerServiceError(
                "No available feature position.",
                409
            );
        }

        const hasPublishedFeature = existingFeatures.some(
            (item) => item.isPublished
        );

        const [createdFeature] = await tx
            .insert(banner)
            .values({
                ...content,
                type: "feature",
                displayOrder: nextPosition,
                isPublished: !hasPublishedFeature,
            })
            .returning();

        if (!createdFeature) {
            throw new BannerServiceError(
                "Unable to create Feature Section.",
                500
            );
        }

        return formatBanner(createdFeature, "admin");
    });
};

// Update Feature Section
export const updateFeature = async (
    id: number,
    input: BannerInput,
    preserveButtonUrl = false
) => {
    return withTransaction(async (tx) => {
        await lockBannerCollection(tx);

        const [existingFeature] = await tx
            .select()
            .from(banner)
            .where(
                and(
                    eq(banner.id, id),
                    eq(banner.type, "feature")
                )
            )
            .limit(1);

        if (!existingFeature) {
            throw new BannerServiceError(
                "Feature Section not found.",
                404
            );
        }

        const content = await prepareBannerContent(
            tx,
            input,
            existingFeature
        );

        const [updatedFeature] = await tx
            .update(banner)
            .set({
                ...content,

                buttonUrl: preserveButtonUrl
                    ? existingFeature.buttonUrl
                    : content.buttonUrl,

                updatedAt: new Date(),
            })
            .where(
                and(
                    eq(banner.id, id),
                    eq(banner.type, "feature")
                )
            )
            .returning();

        if (!updatedFeature) {
            throw new BannerServiceError(
                "Unable to update Feature Section.",
                500
            );
        }

        return formatBanner(updatedFeature, "admin");
    });
};

// Get Feature Sections within a transaction
const getFeatureCollection = async (
    tx: DatabaseTransaction
) => {
    return tx
        .select()
        .from(banner)
        .where(eq(banner.type, "feature"))
        .orderBy(
            asc(banner.displayOrder),
            asc(banner.id)
        );
};

// Find an existing Feature Section
const findFeature = (
    features: Banner[],
    id: number
) => {
    const feature = features.find(
        (item) => item.id === id
    );

    if (!feature) {
        throw new BannerServiceError(
            "Feature Section not found.",
            404
        );
    }

    return feature;
};

// Check whether a feature is the last published section
const isLastPublishedFeature = (
    features: Banner[],
    feature: Banner
) => {
    return (
        feature.isPublished &&
        !features.some(
            (item) =>
                item.id !== feature.id &&
                item.isPublished
        )
    );
};

// Update display positions
const applyFeatureOrder = async (
    tx: DatabaseTransaction,
    featureIds: number[]
) => {
    await tx.execute(
        sql`
            SET CONSTRAINTS banner_display_order_unique DEFERRED
        `
    );

    const positions = featureIds.map(
        (id, index) =>
            sql`WHEN ${id}::integer THEN ${index + 1}::integer`
    );

    const displayOrder = sql<number>`
        CASE ${banner.id}
            ${sql.join(positions, sql` `)}
            ELSE ${banner.displayOrder}
        END
    `;

    const updatedFeatures = await tx
        .update(banner)
        .set({
            displayOrder,
            updatedAt: new Date(),
        })
        .where(
            and(
                eq(banner.type, "feature"),
                inArray(banner.id, featureIds)
            )
        )
        .returning();

    if (updatedFeatures.length !== featureIds.length) {
        throw new BannerServiceError(
            "Unable to update feature positions.",
            409
        );
    }

    return updatedFeatures.sort(
        (a, b) => a.displayOrder - b.displayOrder
    );
};

// Publish or unpublish Feature Section
export const updateFeaturePublication = async (
    id: number,
    isPublished: boolean
) => {
    return withTransaction(async (tx) => {
        await lockBannerCollection(tx);

        const features = await getFeatureCollection(tx);

        const feature = findFeature(features, id);

        // Avoid unnecessary database updates
        if (feature.isPublished === isPublished) {
            return formatBanner(feature, "admin");
        }

        // At least one feature must remain published
        if (
            !isPublished &&
            isLastPublishedFeature(features, feature)
        ) {
            throw new BannerServiceError(
                "At least one Feature Section must remain published.",
                409
            );
        }

        const [updatedFeature] = await tx
            .update(banner)
            .set({
                isPublished,
                updatedAt: new Date(),
            })
            .where(
                and(
                    eq(banner.id, id),
                    eq(banner.type, "feature")
                )
            )
            .returning();

        if (!updatedFeature) {
            throw new BannerServiceError(
                "Feature Section not found.",
                404
            );
        }

        return formatBanner(updatedFeature, "admin");
    });
};

// Delete Feature Section
export const deleteFeature = async (
    id: number
) => {
    return withTransaction(async (tx) => {
        await lockBannerCollection(tx);

        const features = await getFeatureCollection(tx);

        const feature = findFeature(features, id);

        // Prevent deleting the only feature
        if (features.length <= 1) {
            throw new BannerServiceError(
                "At least one Feature Section is required.",
                409
            );
        }

        // Prevent deleting the last published feature
        if (isLastPublishedFeature(features, feature)) {
            throw new BannerServiceError(
                "Publish another Feature Section before deleting this one.",
                409
            );
        }

        const [deletedFeature] = await tx
            .delete(banner)
            .where(
                and(
                    eq(banner.id, id),
                    eq(banner.type, "feature")
                )
            )
            .returning({
                id: banner.id,
            });

        if (!deletedFeature) {
            throw new BannerServiceError(
                "Feature Section not found.",
                404
            );
        }

        // Recalculate remaining display positions
        const remainingFeatures = features.filter(
            (item) => item.id !== id
        );

        const requiresReorder = remainingFeatures.some(
            (item, index) => item.displayOrder !== index + 1
        );

        const orderedFeatures = requiresReorder
            ? await applyFeatureOrder(
                tx,
                remainingFeatures.map((item) => item.id)
            )
            : remainingFeatures;

        return {
            id: deletedFeature.id,
            features: orderedFeatures.map(
                (item) => formatBanner(item, "admin")
            ),
        };
    });
};

// Duplicate Feature Section
export const duplicateFeature = async (
    id: number
) => {
    return withTransaction(async (tx) => {
        await lockBannerCollection(tx);

        const features = await getFeatureCollection(tx);

        const feature = findFeature(features, id);

        if (features.length >= MAX_FEATURE_SECTIONS) {
            throw new BannerServiceError(
                "You can create a maximum of three Feature Sections.",
                409
            );
        }

        const occupiedPositions = new Set(
            features.map((item) => item.displayOrder)
        );

        const nextPosition = [1, 2, 3].find(
            (position) => !occupiedPositions.has(position)
        );

        if (nextPosition === undefined) {
            throw new BannerServiceError(
                "No available feature position.",
                409
            );
        }

        const suffix = " (Copy)";

        const title = Array.from(feature.title)
            .slice(0, 150 - suffix.length)
            .join("")
            .trimEnd();

        const [duplicatedFeature] = await tx
            .insert(banner)
            .values({
                title: `${title}${suffix}`,
                type: "feature",
                videoId: feature.videoId,
                logoId: feature.logoId,
                logoAlt: feature.logoAlt,
                subtitle: feature.subtitle,
                buttonText: feature.buttonText,
                buttonUrl: feature.buttonUrl,
                displayOrder: nextPosition,
                isPublished: false,
            })
            .returning();

        if (!duplicatedFeature) {
            throw new BannerServiceError(
                "Unable to duplicate Feature Section.",
                500
            );
        }

        return formatBanner(duplicatedFeature, "admin");
    });
};

// Reorder Feature Sections
export const reorderFeatures = async (
    featureIds: number[],
    previousIds: number[]
) => {
    return withTransaction(async (tx) => {
        await lockBannerCollection(tx);

        const features = await getFeatureCollection(tx);

        const currentIds = features.map(
            (feature) => feature.id
        );

        // Verify the collection has not changed
        const collectionChanged =
            currentIds.length !== previousIds.length ||
            currentIds.some(
                (id, index) => id !== previousIds[index]
            );

        if (collectionChanged) {
            throw new BannerServiceError(
                "The feature collection has changed. Refresh and try again.",
                409
            );
        }

        // Verify all requested IDs belong to the collection
        if (
            featureIds.length !== currentIds.length ||
            new Set(featureIds).size !== featureIds.length ||
            !featureIds.every((id) => currentIds.includes(id))
        ) {
            throw new BannerServiceError(
                "Invalid Feature Section order.",
                400
            );
        }

        // Avoid updating an unchanged collection
        const hasChanges = featureIds.some(
            (id, index) => id !== currentIds[index]
        );

        if (!hasChanges) {
            return features.map(
                (feature) => formatBanner(feature, "admin")
            );
        }

        const updatedFeatures = await applyFeatureOrder(
            tx,
            featureIds
        );

        return updatedFeatures.map(
            (feature) => formatBanner(feature, "admin")
        );
    });
};
