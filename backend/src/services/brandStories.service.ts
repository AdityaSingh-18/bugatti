import {
    asc,
    desc,
    eq,
} from "drizzle-orm";

import { db } from "../db/index.js";

import {
    brandStories,
    type BrandStory,
} from "../db/schema/index.js";

type StoryScope = "public" | "admin";

// Format Brand Story response
const formatBrandStory = (
    story: BrandStory,
    scope: StoryScope
) => {
    const mediaPath = scope === "public"
        ? "/api/media"
        : "/api/admin/media";

    const publicStory = {
        id: story.id,
        title: story.title,
        image: `${mediaPath}/${story.imageId}`,
        imageAlt: story.imageAlt,
        buttonText: story.buttonText,
        buttonUrl: story.buttonUrl,
        displayOrder: story.displayOrder,
    };

    if (scope === "admin") {
        return {
            ...publicStory,
            imageId: story.imageId,
            isPublished: story.isPublished,
            createdAt: story.createdAt,
            updatedAt: story.updatedAt,
        };
    }

    return publicStory;
};

// Get Brand Stories
export const getBrandStories = async (
    scope: StoryScope
) => {
    const stories = await db
        .select()
        .from(brandStories)
        .where(
            scope === "public"
                ? eq(brandStories.isPublished, true)
                : undefined
        )
        .orderBy(
            desc(brandStories.isPublished),
            asc(brandStories.displayOrder),
            desc(brandStories.createdAt),
            desc(brandStories.id)
        );

    return stories.map(
        (story) => formatBrandStory(story, scope)
    );
};
