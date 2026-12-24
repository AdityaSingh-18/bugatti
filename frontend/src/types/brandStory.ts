export type BrandStory = {
    id: number;
    title: string;
    image: string;
    imageAlt: string;
    buttonText: string;
    buttonUrl: string | null;
    displayOrder: number | null;
};

export type AdminBrandStory = BrandStory & {
    imageId: number;
    isPublished: boolean;
    createdAt: string;
    updatedAt: string;
};

export type BrandStoryStatus =
    | "all"
    | "published"
    | "draft";

export type BrandStoryFilterState = {
    search: string;
    status: BrandStoryStatus;
};

export type BrandStoryFields = {
    title: string;
    imageAlt: string;
    buttonText: string;
    buttonUrl: string;
};

export type BrandStoryEditorState = {
    story: AdminBrandStory | null;
};

export const MAX_PUBLISHED_STORIES = 3;
