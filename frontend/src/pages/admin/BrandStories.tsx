import { useState } from "react";
  
import { BrandStoryCard } from "../../components/admin/brandStories/BrandStoryCard";
import { BrandStoryFilters } from "../../components/admin/brandStories/BrandStoryFilters";
import { BrandStoryForm } from "../../components/admin/brandStories/BrandStoryForm";
import { BrandStoryActionDialog } from "../../components/admin/brandStories/BrandStoryActionDialog";

import { useAdminBrandStories } from "../../hooks/useAdminBrandStories";
import { useBrandStoryActions } from "../../hooks/useBrandStoryActions";
import { useAuth } from "../../hooks/useAuth";

import { 
    type AdminBrandStory, 
    type BrandStoryEditorState, 
    MAX_PUBLISHED_STORIES 
} from "../../types/brandStory";

import {
    AlertCircle,
    ArrowDownUp,
    BookOpen,
    LoaderCircle,
    Plus,
    RefreshCw,
    SearchX,
} from "lucide-react";

import { notify } from "../../lib/toast";
  
// Loading skeleton
const BrandStorySkeleton = () => {
    return (
        <div className="grid grid-cols-1 gap-5 p-4 @xl:p-6 @[38rem]:grid-cols-2 @[62rem]:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
                <div
                    key={index}
                    className="overflow-hidden rounded-2xl border border-admin-border bg-admin-card motion-safe:animate-pulse"
                >
                    <div className="aspect-video bg-admin-sidebar" />

                    <div className="p-5">
                        <div className="h-5 w-3/4 rounded-lg bg-admin-sidebar" />
                        <div className="mt-3 h-3 w-1/2 rounded-lg bg-admin-sidebar" />

                        <div className="mt-5 flex items-center justify-between border-t border-admin-border pt-4">
                            <div className="h-4 w-24 rounded-lg bg-admin-sidebar" />
                            <div className="h-7 w-20 rounded-lg bg-admin-sidebar" />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

// Publication capacity
const PublicationCapacity = ({
    published,
}: {
    published: number;
}) => {
    return (
        <div className="flex items-center gap-3 rounded-xl border border-admin-border bg-admin-card px-4 py-2.5
            shadow-admin-card">
            <div
                aria-hidden="true"
                className="flex items-center gap-1"
            >
                {Array.from(
                    { length: MAX_PUBLISHED_STORIES },
                    (_, index) => (
                        <span
                            key={index}
                            className={`h-4 w-1.5 rounded-full transition-colors duration-300
                                ${index < published
                                    ? "bg-admin-success"
                                    : "bg-admin-border"
                                }`}
                        />
                    )
                )}
            </div>

            <div className="flex items-center gap-1.5 text-[13px]">
                <span className="font-semibold tabular-nums text-admin-text">
                    {published} / {MAX_PUBLISHED_STORIES}
                </span>

                <span className="text-admin-muted">
                    Published
                </span>
            </div>
        </div>
    );
};

export const BrandStories = () => {
    const { canManageContent } = useAuth();

    const {
        stories,
        setStories,
        filteredStories,
        filters,
        setFilters,
        resetFilters,
        counts,
        isLoading,
        error,
        refetch,
    } = useAdminBrandStories();

    const actions = useBrandStoryActions(
        refetch,
        resetFilters
    );

    const [editor, setEditor] = useState<BrandStoryEditorState | null>(null);

    // Handle successful story creation and editing
    const handleSave = (savedStory: AdminBrandStory) => {
        const isEditing = Boolean(editor?.story);

        setStories((previous) => {
            if (isEditing) {
                return previous.map(
                    (story) => story.id === savedStory.id
                        ? savedStory
                        : story
                );
            }

            const published = previous.filter(
                (story) => story.isPublished
            );

            const drafts = previous.filter(
                (story) => !story.isPublished
            );

            return [
                ...published,
                savedStory,
                ...drafts,
            ];
        });

        setEditor(null);

        if (!isEditing) {
            resetFilters();
        }

        notify.success(
            isEditing
            ? "Brand Story updated"
            : "Brand Story created",
            isEditing
                ? `${savedStory.title} has been updated.`
                : savedStory.isPublished
                    ? `${savedStory.title} has been published.`
                    : `${savedStory.title} has been saved as a draft.`
        );
    };

    const initialLoading = isLoading && stories.length === 0;
    const isBusy = isLoading || actions.busy;

    return (
        <div className="@container px-4 py-4 sm:px-6 md:px-8">
            {/* Page header */}
            <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-admin-text sm:text-3xl">
                        Brand Stories
                    </h1>

                    <p className="mt-2 text-sm text-admin-muted">
                        Manage the stories featured in La Maison Bugatti.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    {/* Publication capacity */}
                    {!initialLoading && !error && (
                        <PublicationCapacity published={counts.published} />
                    )}

                    {/* Updating indicator */}
                    {actions.busy && (
                        <span
                            role="status"
                            className="flex items-center gap-2 text-xs text-admin-muted"
                        >
                            <LoaderCircle
                                size={15}
                                className="motion-safe:animate-spin"
                            />
                            Updating...
                        </span>
                    )}

                    {/* Refresh */}
                    <button
                        type="button"
                        onClick={refetch}
                        disabled={isBusy}
                        title="Refresh stories"
                        aria-label="Refresh stories"
                        className="flex size-11 cursor-pointer items-center
                            justify-center rounded-xl border border-admin-border
                            bg-admin-card text-admin-muted shadow-sm
                            transition-all duration-200
                            enabled:hover:border-admin-primary/30
                            enabled:hover:bg-admin-primary-light
                            enabled:hover:text-admin-primary
                            disabled:cursor-wait disabled:opacity-60
                            focus-visible:outline-2 focus-visible:outline-offset-2
                            focus-visible:outline-admin-primary"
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

                    {/* Reorder */}
                    {counts.published > 1 && !error && (
                        <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => actions.openReorder(stories)}
                            className="inline-flex h-11 cursor-pointer items-center
                                justify-center gap-2 rounded-xl border border-admin-border
                                bg-admin-card px-4 text-sm font-medium text-admin-text
                                shadow-sm transition-all duration-200
                                enabled:hover:border-admin-primary/30
                                enabled:hover:bg-admin-primary-light
                                enabled:hover:text-admin-primary
                                disabled:cursor-wait disabled:opacity-50"
                        >
                            <ArrowDownUp size={17} strokeWidth={1.8} />
                            Reorder
                        </button>
                    )}

                    {/* Add Story */}
                    <button
                        type="button"
                        disabled={isBusy || Boolean(error)}
                        onClick={() => setEditor({
                            story: null,
                        })}
                        className="inline-flex h-11 cursor-pointer items-center
                            justify-center gap-2 rounded-xl bg-admin-primary
                            px-5 text-sm font-medium text-white shadow-sm
                            transition-all duration-200
                            enabled:hover:bg-admin-primary-hover
                            motion-safe:enabled:active:scale-[0.98]
                            disabled:cursor-not-allowed disabled:opacity-50
                            focus-visible:outline-2 focus-visible:outline-offset-2
                            focus-visible:outline-admin-primary"
                    >
                        <Plus size={18} strokeWidth={1.8} />
                        Add Story
                    </button>
                </div>
            </header>

            {/* Story collection */}
            <section
                aria-label="Brand Story collection"
                aria-busy={isLoading}
                className="rounded-2xl border border-admin-border bg-admin-card shadow-admin-card"
            >
                {/* Filters */}
                {!initialLoading && stories.length > 0 && (
                    <BrandStoryFilters
                        filters={filters}
                        counts={counts}
                        onChange={setFilters}
                    />
                )}

                {/* Loading */}
                {initialLoading ? (
                    <>
                        <span className="sr-only" role="status">
                            Loading Brand Stories
                        </span>

                        <BrandStorySkeleton />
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

                        <h2 className="mt-5 text-lg font-semibold tracking-tight text-admin-text">
                            Unable to load stories
                        </h2>

                        <p className="mt-2 max-w-sm text-sm leading-6 text-admin-muted">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={refetch}
                            className="mt-6 inline-flex h-11 cursor-pointer
                                items-center justify-center gap-2 rounded-xl
                                bg-admin-primary px-5 text-sm font-medium
                                text-white transition-colors duration-200
                                hover:bg-admin-primary-hover"
                        >
                            <RefreshCw size={16} strokeWidth={1.8} />
                            Try Again
                        </button>
                    </div>
                ) : stories.length === 0 ? (
                    /* Empty collection */
                    <div className="flex min-h-96 flex-col items-center justify-center px-6 py-16 text-center">
                        <div className="flex size-16 items-center justify-center rounded-2xl bg-admin-peach text-[#92633D]">
                            <BookOpen size={28} strokeWidth={1.5} />
                        </div>

                        <h2 className="mt-5 text-xl font-semibold tracking-tight text-admin-text">
                            No brand stories yet
                        </h2>

                        <p className="mt-2 max-w-sm text-sm leading-6 text-admin-muted">
                            Your story collection is empty. Create your first story.
                        </p>

                        <button
                            type="button"
                            onClick={() => setEditor({
                                story: null,
                            })}
                            className="mt-6 inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-admin-primary
                                px-5 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:bg-admin-primary-hover
                                motion-safe:active:scale-[0.98]"
                        >
                            <Plus size={17} strokeWidth={1.8} />
                            Create first story
                        </button>
                    </div>
                ) : filteredStories.length === 0 ? (
                    /* No search results */
                    <div className="flex min-h-80 flex-col items-center justify-center px-6 py-16 text-center">
                        <div className="flex size-14 items-center justify-center rounded-2xl bg-admin-sidebar text-admin-muted">
                            <SearchX size={25} strokeWidth={1.6} />
                        </div>

                        <h2 className="mt-5 text-lg font-semibold tracking-tight text-admin-text">
                            No matching stories
                        </h2>

                        <p className="mt-2 text-sm text-admin-muted">
                            Try a different search or adjust your filters.
                        </p>

                        <button
                            type="button"
                            onClick={resetFilters}
                            className="mt-5 cursor-pointer rounded-xl
                                border border-admin-border bg-admin-card
                                px-4 py-2.5 text-sm font-medium text-admin-primary
                                transition-colors duration-200
                                hover:bg-admin-primary-light"
                        >
                            Clear filters
                        </button>
                    </div>
                ) : (
                    <>
                        {/* Story gallery */}
                        <div className="grid grid-cols-1 gap-5 p-4 @xl:p-6 @[38rem]:grid-cols-2 @[62rem]:grid-cols-3">
                            {filteredStories.map((story, index) => (
                                <BrandStoryCard
                                    key={`${story.id}-${story.imageId}`}
                                    story={story}
                                    index={index}
                                    publishedCount={counts.published}
                                    disabled={isBusy}
                                    onEdit={(selectedStory) => setEditor({
                                        story: selectedStory,
                                    })}
                                    onToggle={() => actions.toggle(story)}
                                    onDuplicate={() => actions.duplicate(story)}
                                    onDelete={() => actions.openDelete(story)}
                                />
                            ))}
                        </div>

                        {/* Collection footer */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-admin-border
                            px-4 py-4 @xl:px-6">
                            <p
                                aria-live="polite"
                                className="text-[13px] text-admin-muted"
                            >
                                Showing{" "}
                                <span className="font-medium text-admin-text">
                                    {filteredStories.length}
                                </span>
                                {" "}of{" "}
                                <span className="font-medium text-admin-text">
                                    {stories.length}
                                </span>
                                {" "}stories
                            </p>

                            <p className="text-xs text-admin-muted">
                                Up to {MAX_PUBLISHED_STORIES} stories can be published.
                            </p>
                        </div>
                    </>
                )}
            </section>

            {/* Brand Story editor */}
            {editor && (
                <BrandStoryForm
                    story={editor.story}
                    firstStory={counts.published === 0}
                    onSave={handleSave}
                    onCancel={() => setEditor(null)}
                />
            )}

            {/* Brand Story management dialog */}
            {actions.dialog && (canManageContent || actions.dialog.kind === "reorder") && (
                <BrandStoryActionDialog
                    stories={
                        actions.dialog.kind === "reorder"
                            ? actions.dialog.stories
                            : []
                    }
                    storyToDelete={
                        actions.dialog.kind === "delete"
                            ? actions.dialog.story
                            : null
                    }
                    busy={actions.busy}
                    error={actions.error}
                    onCancel={actions.close}
                    onConfirm={actions.confirm}
                />
            )}
        </div>
    );
};
