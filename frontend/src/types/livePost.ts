export type LivePost = {
    id: number;
    image: string;
    imageAlt: string;
    likeCount: number;
    commentCount: number;
    displayOrder: number | null;
};

export type AdminLivePost = LivePost & {
    imageId: number;
    isPublished: boolean;
    createdAt: string;
    updatedAt: string;
};

export type LivePostStatus =
    | "all"
    | "published"
    | "draft";

export type LivePostFilterState = {
    search: string;
    status: LivePostStatus;
};

export type LivePostFields = {
    imageAlt: string;
    likeCount: number;
    commentCount: number;
};

export type LivePostEditorState = {
    post: AdminLivePost | null;
};

export type LivePostAction =
    | "publish"
    | "unpublish"
    | "duplicate"
    | "delete";

export type LivePostActionState = {
    action: LivePostAction;
    post: AdminLivePost;
};

export type PublicLivePostsResponse = {
    posts: LivePost[];
    hasMore: boolean;
    nextOffset: number | null;
};

export const MAX_ENGAGEMENT_COUNT = 2147483647;

export const MIN_PUBLISHED_POSTS = 1;

export const MAX_IMAGE_ALT_LENGTH = 255;