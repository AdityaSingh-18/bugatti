import {
    useLayoutEffect,
    useRef,
    useState,
} from "react";

import {
    AlertCircle,
    ArrowDown,
    ArrowUp,
    ArrowUpDown,
    Check,
    GripVertical,
    Heart,
    LoaderCircle,
    MessageCircle,
    RotateCcw,
    X,
} from "lucide-react";

import {
    Reorder,
    useDragControls,
    useReducedMotion,
} from "framer-motion";

import { DemoNotice } from "../auth/DemoNotice";

import { reorderAdminLivePosts } from "../../../services/livePosts.service";

import { formatEngagement } from "../../../lib/formatEngagement";

import { useAuth } from "../../../hooks/useAuth";

import type { AdminLivePost } from "../../../types/livePost";

type Props = {
    posts: AdminLivePost[];
    onSuccess: (posts: AdminLivePost[]) => void;
    onCancel: () => void;
};

type ReorderItemProps = {
    post: AdminLivePost;
    index: number;
    total: number;
    disabled: boolean;
    onMove: (index: number, direction: -1 | 1) => void;
};

// Individual draggable post
const ReorderLivePostItem = ({
    post,
    index,
    total,
    disabled,
    onMove,
}: ReorderItemProps) => {
    const controls = useDragControls();
    const reduceMotion = useReducedMotion();

    return (
        <Reorder.Item
            value={post}
            dragListener={false}
            dragControls={controls}
            dragMomentum={false}
            dragElastic={0}
            transition={{
                duration: reduceMotion ? 0 : 0.22,
                ease: [0.22, 1, 0.36, 1],
            }}
            whileDrag={{
                scale: reduceMotion ? 1 : 1.015,
                boxShadow: "0 12px 30px rgba(35,47,50,0.12)",
                zIndex: 10,
            }}
            className="relative flex items-center gap-2.5 rounded-2xl border border-admin-border
                bg-admin-card p-3 sm:gap-4 sm:p-4"
        >
            {/* Drag handle */}
            <button
                type="button"
                disabled={disabled}
                tabIndex={-1}
                title="Drag to reorder"
                aria-label={`Drag post ${index + 1}`}
                onPointerDown={(event) => {
                    if (!disabled) {
                        controls.start(event);
                    }
                }}
                className="flex h-11 w-6 shrink-0 cursor-grab touch-none items-center justify-center
                    rounded-lg text-admin-muted/60 transition-colors duration-200
                    hover:bg-admin-sidebar hover:text-admin-primary active:cursor-grabbing disabled:cursor-wait"
            >
                <GripVertical size={19} strokeWidth={1.7} />
            </button>

            {/* Thumbnail and position */}
            <div className="relative shrink-0">
                <img
                    src={post.image}
                    alt=""
                    draggable={false}
                    className="pointer-events-none size-14 rounded-xl bg-admin-sidebar object-cover
                        object-center select-none sm:size-17"
                />

                <span className="absolute -right-1.5 -bottom-1.5 inline-flex h-6 min-w-6 items-center justify-center
                    rounded-lg border-2 border-admin-card bg-admin-primary px-1 text-[10px] font-semibold tabular-nums text-white"
                >
                    {String(index + 1).padStart(2, "0")}
                </span>
            </div>

            {/* Post information */}
            <div className="min-w-0 flex-1">
                <p className="line-clamp-2 wrap-anywhere text-sm font-medium leading-5 text-admin-text">
                    {post.imageAlt}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-admin-muted">
                    <span className="inline-flex items-center gap-1.5">
                        <Heart size={13} strokeWidth={1.7} />
                        {formatEngagement(post.likeCount)}
                    </span>

                    <span className="inline-flex items-center gap-1.5">
                        <MessageCircle size={13} strokeWidth={1.7} />
                        {formatEngagement(post.commentCount)}
                    </span>
                </div>
            </div>

            {/* Manual reorder controls */}
            <div className="flex shrink-0 flex-col items-center gap-1 sm:flex-row sm:gap-1.5">
                <button
                    type="button"
                    disabled={disabled || index === 0}
                    onClick={() => onMove(index, -1)}
                    aria-label={`Move ${post.imageAlt} up`}
                    title="Move up"
                    className="flex size-8 cursor-pointer items-center justify-center rounded-lg border
                        border-admin-border text-admin-muted transition-colors duration-200
                        enabled:hover:bg-admin-primary-light enabled:hover:text-admin-primary
                        disabled:cursor-not-allowed disabled:opacity-30"
                >
                    <ArrowUp size={15} strokeWidth={1.8} />
                </button>

                <button
                    type="button"
                    disabled={disabled || index === total - 1}
                    onClick={() => onMove(index, 1)}
                    aria-label={`Move ${post.imageAlt} down`}
                    title="Move down"
                    className="flex size-8 cursor-pointer items-center justify-center rounded-lg border
                        border-admin-border text-admin-muted transition-colors duration-200
                        enabled:hover:bg-admin-primary-light enabled:hover:text-admin-primary
                        disabled:cursor-not-allowed disabled:opacity-30"
                >
                    <ArrowDown size={15} strokeWidth={1.8} />
                </button>
            </div>
        </Reorder.Item>
    );
};

export const ReorderLivePostsDialog = ({
    posts,
    onSuccess,
    onCancel,
}: Props) => {
    const { canManageContent } = useAuth();

    const dialogRef = useRef<HTMLDialogElement>(null);
    const lock = useRef(false);

    const reduceMotion = useReducedMotion();

    const [originalPosts] = useState(() =>
        posts
            .filter((post) => post.isPublished)
            .sort(
                (a, b) =>
                    (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
            )
    );

    const [orderedPosts, setOrderedPosts] = useState(
        () => [...originalPosts]
    );

    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const hasChanges = orderedPosts.some(
        (post, index) => post.id !== originalPosts[index]?.id
    );

    // Open reorder dialog
    useLayoutEffect(() => {
        const dialog = dialogRef.current!;

        dialog.showModal();

        if (!reduceMotion) {
            dialog.animate(
                [
                    {
                        opacity: 0,
                        transform: "translateY(12px) scale(0.98)",
                    },
                    {
                        opacity: 1,
                        transform: "translateY(0) scale(1)",
                    },
                ],
                {
                    duration: 250,
                    easing: "cubic-bezier(.22,1,.36,1)",
                }
            );
        }

        return () => dialog.close();
    }, [reduceMotion]);

    // Handle drag-and-drop
    const handleReorder = (updatedPosts: AdminLivePost[]) => {
        if (lock.current) return;

        setOrderedPosts(updatedPosts);
        setError(null);
    };

    // Move post manually
    const handleMove = (
        index: number,
        direction: -1 | 1
    ) => {
        if (lock.current)  return;

        const targetIndex = index + direction;

        if (
            targetIndex < 0 ||
            targetIndex >= orderedPosts.length
        ) {
            return;
        }

        setOrderedPosts((previous) => {
            const updated = [...previous];

            [updated[index], updated[targetIndex]] = [
                updated[targetIndex],
                updated[index],
            ];

            return updated;
        });

        setError(null);
    };

    // Restore original order
    const handleReset = () => {
        if (lock.current)  return;

        setOrderedPosts([...originalPosts]);
        setError(null);
    };

    // Save updated display order
    const handleSave = async () => {
        if (!canManageContent || lock.current || !hasChanges)  return;

        lock.current = true;

        setIsSaving(true);
        setError(null);

        try {
            const updatedPosts = await reorderAdminLivePosts(
                orderedPosts.map((post) => post.id),
                originalPosts.map((post) => post.id)
            );

            onSuccess(updatedPosts);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to update post order."
            );
        } finally {
            lock.current = false;

            setIsSaving(false);
        }
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="reorder-live-posts-title"
            aria-busy={isSaving}
            onCancel={(event) => {
                event.preventDefault();

                if (!lock.current) onCancel();
            }}
            className="m-auto max-h-[92dvh] w-[calc(100%-2rem)] max-w-[680px] overflow-hidden rounded-3xl
                border border-admin-border bg-admin-card p-0 text-admin-text
                shadow-[0_24px_80px_-16px_rgba(35,47,50,0.25)] backdrop:bg-black/30 backdrop:backdrop-blur-[4px]"
        >
            <div className="flex max-h-[92dvh] flex-col">
                {/* Header */}
                <header className="flex shrink-0 items-start justify-between gap-4 border-b border-admin-border 
                    px-5 py-6 sm:px-7"
                >
                    <div className="flex items-start gap-4">
                        <div className="hidden size-12 shrink-0 items-center justify-center rounded-2xl
                            bg-admin-primary-light text-admin-primary sm:flex"
                        >
                            <ArrowUpDown size={21} strokeWidth={1.7} />
                        </div>

                        <div>
                            <h2
                                id="reorder-live-posts-title"
                                className="text-xl font-semibold tracking-tight"
                            >
                                Reorder Posts
                            </h2>

                            <p className="mt-1.5 text-[13px] leading-5 text-admin-muted">
                                Arrange published posts in the order they appear on your homepage.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        disabled={isSaving}
                        onClick={onCancel}
                        aria-label="Close dialog"
                        className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl
                            text-admin-muted transition-colors hover:bg-admin-sidebar hover:text-admin-text
                            disabled:opacity-40"
                    >
                        <X size={19} strokeWidth={1.7} />
                    </button>
                </header>

                {/* Collection heading */}
                <div className="flex shrink-0 items-center justify-between gap-3 px-5 py-4 sm:px-7">
                    <span className="text-[13px] font-medium text-admin-muted">
                        {orderedPosts.length} published posts
                    </span>

                    <button
                        type="button"
                        disabled={!hasChanges || isSaving}
                        onClick={handleReset}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-[13px]
                            font-medium text-admin-primary transition-colors duration-200
                            enabled:hover:text-admin-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <RotateCcw size={14} strokeWidth={1.8} />
                        Reset order
                    </button>
                </div>

                {/* Draggable collection */}
                <Reorder.Group
                    axis="y"
                    values={orderedPosts}
                    onReorder={handleReorder}
                    layoutScroll
                    aria-label="Live Post display order"
                    className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-5 pt-1 pb-6 sm:px-7"
                >
                    {orderedPosts.map((post, index) => (
                        <ReorderLivePostItem
                            key={post.id}
                            post={post}
                            index={index}
                            total={orderedPosts.length}
                            disabled={isSaving}
                            onMove={handleMove}
                        />
                    ))}
                </Reorder.Group>

                {/* Error */}
                {error && (
                    <div
                        role="alert"
                        className="mx-5 mb-4 flex shrink-0 items-start gap-2.5 rounded-xl border border-admin-danger/20
                            bg-admin-rose/50 px-4 py-3 text-sm text-admin-danger sm:mx-7"
                    >
                        <AlertCircle
                            size={17}
                            className="mt-0.5 shrink-0"
                        />
                        {error}
                    </div>
                )}

                <DemoNotice className="mx-5 mb-4 shrink-0 sm:mx-6">
                    Try rearranging published posts. Changes will be discarded when you close this dialog.
                </DemoNotice>

                {/* Footer */}
                <footer className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-admin-border
                    bg-admin-bg/50 px-5 py-5 sm:px-7"
                >
                    <button
                        type="button"
                        disabled={isSaving}
                        onClick={onCancel}
                        className="h-11 cursor-pointer rounded-xl border border-admin-border bg-admin-card
                            px-5 text-sm font-medium text-admin-text transition-colors duration-200
                            hover:bg-admin-sidebar disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        disabled={!canManageContent || !hasChanges || isSaving}
                        title={
                            !canManageContent
                                ? "Saving the order is disabled in demo mode"
                                : undefined
                        }
                        onClick={handleSave}
                        className="inline-flex h-11 cursor-pointer items-center justify-center gap-2
                            rounded-xl bg-admin-primary px-5 text-sm font-medium text-white shadow-sm
                            transition-all duration-200 enabled:hover:bg-admin-primary-hover
                            motion-safe:enabled:active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isSaving ? (
                            <LoaderCircle
                                size={17}
                                className="motion-safe:animate-spin"
                            />
                        ) : (
                            <Check size={17} strokeWidth={1.8} />
                        )}
                        {isSaving ? "Saving..." : "Save order"}
                    </button>
                </footer>
            </div>
        </dialog>
    );
};
