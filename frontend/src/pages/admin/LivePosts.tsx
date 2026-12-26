import { useState } from "react";

import {
    AlertCircle,
    ArrowUpDown,
    Images,
    Plus,
    RefreshCw,
    SearchX,
} from "lucide-react";

import { LivePostCard } from "../../components/admin/livePosts/LivePostCard";
import { LivePostFilters } from "../../components/admin/livePosts/LivePostFilters";
import { LivePostForm } from "../../components/admin/livePosts/LivePostForm";
import { LivePostActionDialog } from "../../components/admin/livePosts/LivePostActionDialog";
import { ReorderLivePostsDialog } from "../../components/admin/livePosts/ReorderLivePostsDialog";

import { useAdminLivePosts } from "../../hooks/useAdminLivePosts";
import { useAuth } from "../../hooks/useAuth";

import type {
    AdminLivePost,
    LivePostActionState,
    LivePostEditorState,
} from "../../types/livePost";

import { notify } from "../../lib/toast";

// Gallery layout
const galleryClass = `grid grid-cols-1 gap-5 p-4 @xl:px-6 @xl:py-6 @[38rem]:grid-cols-2 @[62rem]:grid-cols-3`;

// Loading skeleton
const LivePostSkeleton = () => {
    return (
        <div className="overflow-hidden rounded-2xl border border-admin-border bg-admin-card">
            <div className="m-2.5 mb-0 aspect-[4/3] rounded-xl bg-admin-sidebar motion-safe:animate-pulse"/>

            <div className="space-y-5 p-5">
                <div className="h-4 w-3/4 rounded-lg bg-admin-sidebar motion-safe:animate-pulse"/>

                <div className="flex items-center gap-6 border-t border-admin-border pt-4">
                    {Array.from({ length: 2 }, (_, index) => (
                        <div
                            key={index}
                            className="flex items-center gap-2 motion-safe:animate-pulse"
                        >
                            <div className="size-8 rounded-lg bg-admin-sidebar" />

                            <div className="space-y-1.5">
                                <div className="h-3 w-10 rounded bg-admin-sidebar" />
                                <div className="h-2 w-14 rounded bg-admin-sidebar" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export const LivePosts = () => {
    const { canManageContent } = useAuth();

    const {
        posts,
        setPosts,
        filteredPosts,
        filters,
        setFilters,
        resetFilters,
        counts,
        isLoading,
        error,
        refetch,
    } = useAdminLivePosts();

    const [editor, setEditor] = useState<LivePostEditorState | null>(null);
    const [actionState, setActionState] = useState<LivePostActionState | null>(null);
    const [isReordering, setIsReordering] = useState(false);

    // Handle successful post creation and editing
    const handleSave = (savedPost: AdminLivePost) => {
        const isEditing = Boolean(editor?.post);

        setPosts((previous) => {
            if (isEditing) {
                return previous.map(
                    (post) => post.id === savedPost.id
                        ? savedPost
                        : post
                );
            }

            const published = previous.filter(
                (post) => post.isPublished
            );

            const drafts = previous.filter(
                (post) => !post.isPublished
            );

            return [
                ...published,
                savedPost,
                ...drafts,
            ];
        });

        setEditor(null);

        if (!isEditing) {
            resetFilters();
        }

        notify.success(
            isEditing
                ? "Post updated"
                : savedPost.isPublished
                    ? "Post published"
                    : "Draft created",
            isEditing
                ? "Your changes have been saved."
                : savedPost.isPublished
                    ? "Your first Live Post has been published."
                    : "Your post has been saved as a draft."
        );
    };

    // Handle successful post management actions
    const handleActionSuccess = (updatedPosts: AdminLivePost[]) => {
        if (!actionState)  return;

        const { action } = actionState;

        setPosts(updatedPosts);
        setActionState(null);

        if (action === "duplicate") {
            resetFilters();
        }

        const messages = {
            publish: {
                title: "Post published",
                description: "Your post has been added to Bugatti Live.",
            },
            unpublish: {
                title: "Post unpublished",
                description: "The post has been moved to drafts.",
            },
            duplicate: {
                title: "Post duplicated",
                description: "A new draft has been created.",
            },
            delete: {
                title: "Post deleted",
                description: "The post has been removed from your collection.",
            },
        };

        notify.success(
            messages[action].title,
            messages[action].description
        );
    };

    // Handle successful reordering
    const handleReorderSuccess = (updatedPosts: AdminLivePost[]) => {
        setPosts(updatedPosts);

        setIsReordering(false);

        notify.success(
            "Post order updated",
            "The new homepage sequence has been saved."
        );
    };

    const initialLoading = isLoading && posts.length === 0;

    return (
        <div className="@container px-4 py-4 sm:px-6 md:px-8">
            {/* Page header */}
            <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-admin-text sm:text-3xl">
                        Live Posts
                    </h1>

                    <p className="mt-2 text-sm text-admin-muted">
                        Manage the images and engagement displayed in Bugatti Live.
                    </p>
                </div>

                {/* Page actions */}
                <div className="flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        onClick={refetch}
                        disabled={isLoading}
                        aria-label="Refresh posts"
                        title="Refresh posts"
                        className="flex size-11 cursor-pointer items-center
                            justify-center rounded-xl border
                            border-admin-border bg-admin-card
                            text-admin-muted shadow-sm
                            transition-all duration-200
                            enabled:hover:border-admin-primary/30
                            enabled:hover:bg-admin-primary-light
                            enabled:hover:text-admin-primary
                            disabled:cursor-wait disabled:opacity-60"
                    >
                        <RefreshCw
                            size={18}
                            strokeWidth={1.7}
                            className={isLoading
                                ? "motion-safe:animate-spin"
                                : ""
                            }
                        />
                    </button>

                    {/* Reorder posts */}
                    {counts.published > 1 && (
                        <button
                            type="button"
                            disabled={isLoading || Boolean(error)}
                            onClick={() => setIsReordering(true)}
                            className="inline-flex h-11 cursor-pointer
                                items-center justify-center gap-2 rounded-xl
                                border border-admin-border bg-admin-card
                                px-4 text-sm font-medium text-admin-text
                                shadow-sm transition-all duration-200
                                enabled:hover:border-admin-primary/30
                                enabled:hover:bg-admin-sidebar
                                enabled:hover:text-admin-primary
                                motion-safe:enabled:active:scale-[0.98]
                                disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <ArrowUpDown size={17} strokeWidth={1.7} />
                            Reorder
                        </button>
                    )}

                    {/* Add post */}
                    <button
                        type="button"
                        disabled={isLoading || Boolean(error)}
                        onClick={() => setEditor({
                            post: null,
                        })}
                        className="inline-flex h-11 cursor-pointer items-center
                            justify-center gap-2 rounded-xl bg-admin-primary
                            px-5 text-sm font-medium text-white shadow-sm
                            transition-all duration-200
                            enabled:hover:bg-admin-primary-hover
                            motion-safe:enabled:active:scale-[0.98]
                            disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Plus size={18} strokeWidth={1.8} />
                        Add Post
                    </button>
                </div>
            </header>

            {/* Post collection */}
            <section
                aria-label="Live Posts collection"
                aria-busy={isLoading}
                className="overflow-hidden rounded-2xl border border-admin-border bg-admin-card shadow-admin-card"
            >
                {/* Filters */}
                {!initialLoading && !error && posts.length > 0 && (
                    <LivePostFilters
                        filters={filters}
                        counts={counts}
                        onChange={setFilters}
                    />
                )}

                {initialLoading ? (
                    <>
                        <span className="sr-only" role="status">
                            Loading Live Posts
                        </span>

                        <div
                            aria-hidden="true"
                            className={galleryClass}
                        >
                            {Array.from({ length: 6 }, (_, index) => (
                                <LivePostSkeleton key={index} />
                            ))}
                        </div>
                    </>
                ) : error ? (
                    /* Error state */
                    <div
                        role="alert"
                        className="flex min-h-96 flex-col items-center justify-center px-6 py-16 text-center"
                    >
                        <div className="flex size-16 items-center justify-center rounded-2xl bg-admin-rose text-admin-danger">
                            <AlertCircle size={28} strokeWidth={1.6} />
                        </div>

                        <h2 className="mt-5 text-xl font-semibold tracking-tight text-admin-text">
                            Unable to load posts
                        </h2>

                        <p className="mt-2 max-w-sm text-sm leading-6 text-admin-muted">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={refetch}
                            className="mt-6 inline-flex h-11 cursor-pointer items-center
                                justify-center gap-2 rounded-xl bg-admin-primary px-5 text-sm
                                font-medium text-white transition-colors duration-200 hover:bg-admin-primary-hover"
                        >
                            <RefreshCw size={16} strokeWidth={1.8} />
                            Try again
                        </button>
                    </div>
                ) : posts.length === 0 ? (
                    /* Empty collection */
                    <div className="flex min-h-96 flex-col items-center justify-center px-6 py-16 text-center">
                        <div className="flex size-16 items-center justify-center rounded-2xl bg-admin-lavender text-[#70618F]">
                            <Images size={28} strokeWidth={1.5} />
                        </div>

                        <h2 className="mt-5 text-xl font-semibold tracking-tight text-admin-text">
                            Create your first post
                        </h2>

                        <p className="mt-2 max-w-sm text-sm leading-6 text-admin-muted">
                            Upload an image and add engagement details to start your Bugatti Live collection.
                        </p>

                        <button
                            type="button"
                            onClick={() => setEditor({
                                post: null,
                            })}
                            className="mt-6 inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl
                                bg-admin-primary px-5 text-sm font-medium text-white shadow-sm transition-all duration-200
                                hover:bg-admin-primary-hover motion-safe:active:scale-[0.98]"
                        >
                            <Plus size={17} strokeWidth={1.8} />
                            Create post
                        </button>
                    </div>
                ) : filteredPosts.length === 0 ? (
                    /* No search results */
                    <div className="flex min-h-80 flex-col items-center justify-center px-6 py-16 text-center">
                        <div className="flex size-14 items-center justify-center rounded-2xl bg-admin-sidebar text-admin-muted">
                            <SearchX size={25} strokeWidth={1.6} />
                        </div>

                        <h2 className="mt-5 text-lg font-semibold tracking-tight text-admin-text">
                            No matching posts
                        </h2>

                        <p className="mt-2 text-sm text-admin-muted">
                            Try a different search or change your filters.
                        </p>

                        <button
                            type="button"
                            onClick={resetFilters}
                            className="mt-5 h-10 cursor-pointer rounded-xl border border-admin-border
                                px-4 text-sm font-medium text-admin-primary transition-colors
                                hover:bg-admin-primary-light"
                        >
                            Clear filters
                        </button>
                    </div>
                ) : (
                    <>
                        {/* Post gallery */}
                        <div className={galleryClass}>
                            {filteredPosts.map((post, index) => (
                                <LivePostCard
                                    key={post.id}
                                    post={post}
                                    index={index}
                                    disabled={isLoading}
                                    publishedCount={counts.published}
                                    onEdit={(post) => setEditor({
                                        post,
                                    })}
                                    onAction={(action, post) => {
                                        if (!canManageContent)  return;

                                        setActionState({
                                            action,
                                            post,
                                        });
                                    }}
                                />
                            ))}
                        </div>

                        {/* Collection footer */}
                        <footer className="flex flex-wrap items-center justify-between gap-3 border-t
                            border-admin-border px-4 py-4 @xl:px-6"
                        >
                            <p
                                aria-live="polite"
                                className="text-[13px] text-admin-muted"
                            >
                                Showing{" "}
                                <span className="font-medium text-admin-text">
                                    {filteredPosts.length}
                                </span>
                                {" "}of{" "}
                                <span className="font-medium text-admin-text">
                                    {posts.length}
                                </span>
                                {" "}posts
                            </p>

                            <div className="flex items-center gap-4">
                                <span className="inline-flex items-center gap-1.5 text-xs text-admin-muted">
                                    <span className="size-1.5 rounded-full bg-admin-success"/>
                                    {counts.published} Published
                                </span>

                                <span className="inline-flex items-center gap-1.5 text-xs text-admin-muted">
                                    <span className="size-1.5 rounded-full bg-admin-muted/50" />
                                    {counts.draft} Drafts
                                </span>
                            </div>
                        </footer>
                    </>
                )}
            </section>

            {/* Live Post editor */}
            {editor && (
                <LivePostForm
                    post={editor.post}
                    isFirstPost={counts.published === 0}
                    onSave={handleSave}
                    onCancel={() => setEditor(null)}
                />
            )}

            {/* Post action confirmation */}
            {canManageContent && actionState && (
                <LivePostActionDialog
                    post={actionState.post}
                    action={actionState.action}
                    publishedCount={counts.published}
                    onSuccess={handleActionSuccess}
                    onCancel={() => setActionState(null)}
                />
            )}

            {/* Reorder published posts */}
            {isReordering && (
                <ReorderLivePostsDialog
                    posts={posts}
                    onSuccess={handleReorderSuccess}
                    onCancel={() => setIsReordering(false)}
                />
            )}
        </div>
    );
};
