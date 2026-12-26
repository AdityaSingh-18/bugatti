import {
    useLayoutEffect,
    useRef,
    useState,
} from "react";

import {
    AlertCircle,
    Copy,
    Eye,
    EyeOff,
    Heart,
    LoaderCircle,
    MessageCircle,
    Trash2,
    X,
} from "lucide-react";

import { useReducedMotion } from "framer-motion";

import {
    deleteAdminLivePost,
    duplicateAdminLivePost,
    updateAdminLivePostPublication,
} from "../../../services/livePosts.service";

import { formatEngagement } from "../../../lib/formatEngagement";

import { useAuth } from "../../../hooks/useAuth";

import {
    MIN_PUBLISHED_POSTS,
    type AdminLivePost,
    type LivePostAction,
} from "../../../types/livePost";

type Props = {
    post: AdminLivePost;
    action: LivePostAction;
    publishedCount: number;
    onSuccess: (posts: AdminLivePost[]) => void;
    onCancel: () => void;
};

const actionConfig = {
    publish: {
        title: "Publish post?",
        description:
            "This post will be added to the end of your Bugatti Live collection and become visible on the homepage.",
        buttonText: "Publish post",
        loadingText: "Publishing...",
        icon: Eye,
        iconClass: "bg-admin-primary-light text-admin-primary",
    },
    unpublish: {
        title: "Unpublish post?",
        description:
            "This post will be removed from the homepage and saved as a draft. You can publish it again at any time.",
        buttonText: "Unpublish post",
        loadingText: "Unpublishing...",
        icon: EyeOff,
        iconClass: "bg-admin-peach text-[#92633D]",
    },
    duplicate: {
        title: "Duplicate post?",
        description:
            "A new draft will be created using the same image, alternative text and engagement counts.",
        buttonText: "Duplicate post",
        loadingText: "Duplicating...",
        icon: Copy,
        iconClass: "bg-admin-lavender text-[#70618F]",
    },
    delete: {
        title: "Delete post?",
        description:
            "This post will be permanently removed from your collection. This action cannot be undone.",
        buttonText: "Delete post",
        loadingText: "Deleting...",
        icon: Trash2,
        iconClass: "bg-admin-rose text-admin-danger",
    },
} as const;

export const LivePostActionDialog = ({
    post,
    action,
    publishedCount,
    onSuccess,
    onCancel,
}: Props) => {
    const { canManageContent } = useAuth();

    const dialogRef = useRef<HTMLDialogElement>(null);
    const cancelRef = useRef<HTMLButtonElement>(null);
    const lock = useRef(false);

    const reduceMotion = useReducedMotion();

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const config = actionConfig[action];
    const Icon = config.icon;

    const isDelete = action === "delete";

    const isProtected =
        post.isPublished &&
        publishedCount <= MIN_PUBLISHED_POSTS &&
        (action === "delete" || action === "unpublish");

    // Open confirmation dialog
    useLayoutEffect(() => {
        const dialog = dialogRef.current!;

        dialog.showModal();

        cancelRef.current?.focus();

        if (!reduceMotion) {
            dialog.animate(
                [
                    {
                        opacity: 0,
                        transform: "translateY(12px) scale(0.97)",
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

    // Execute selected action
    const handleConfirm = async () => {
        if (!canManageContent || lock.current || isProtected)  return;

        lock.current = true;

        setIsSubmitting(true);
        setError(null);

        try {
            let updatedPosts: AdminLivePost[];

            switch (action) {
                case "publish":
                    updatedPosts = await updateAdminLivePostPublication(
                        post.id,
                        true
                    );
                    break;

                case "unpublish":
                    updatedPosts = await updateAdminLivePostPublication(
                        post.id,
                        false
                    );
                    break;

                case "duplicate":
                    updatedPosts = await duplicateAdminLivePost(
                        post.id
                    );
                    break;

                case "delete":
                    updatedPosts = await deleteAdminLivePost(
                        post.id
                    );
                    break;
            }

            onSuccess(updatedPosts);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to complete the post operation."
            );
        } finally {
            lock.current = false;

            setIsSubmitting(false);
        }
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="live-post-action-title"
            aria-describedby="live-post-action-description"
            aria-busy={isSubmitting}
            onCancel={(event) => {
                event.preventDefault();

                if (!lock.current) onCancel();
            }}
            className="m-auto max-h-[92dvh] w-[calc(100%-2rem)] max-w-[460px] overflow-y-auto rounded-3xl
                border border-admin-border bg-admin-card p-0 text-admin-text
                shadow-[0_24px_80px_-16px_rgba(35,47,50,0.25)] backdrop:bg-black/30 backdrop:backdrop-blur-[4px]"
        >
            <div className="p-6 sm:p-7">
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                    <div className={`flex size-13 items-center justify-center rounded-2xl ${config.iconClass}`}>
                        <Icon size={23} strokeWidth={1.7} />
                    </div>

                    <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={onCancel}
                        aria-label="Close dialog"
                        className="flex size-9 cursor-pointer items-center justify-center rounded-xl
                            text-admin-muted transition-colors duration-200 hover:bg-admin-sidebar
                            hover:text-admin-text disabled:opacity-40"
                    >
                        <X size={19} strokeWidth={1.7} />
                    </button>
                </div>

                {/* Action information */}
                <h2
                    id="live-post-action-title"
                    className="mt-5 text-xl font-semibold tracking-tight"
                >
                    {config.title}
                </h2>

                <p
                    id="live-post-action-description"
                    className="mt-2 text-sm leading-6 text-admin-muted"
                >
                    {config.description}
                </p>

                {/* Selected post */}
                <div className="mt-5 flex items-center gap-4 rounded-2xl border border-admin-border bg-admin-bg/60 p-3">
                    <img
                        src={post.image}
                        alt={post.imageAlt}
                        className="size-17 shrink-0 rounded-xl bg-admin-sidebar object-cover object-center"
                    />

                    <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 wrap-anywhere text-sm font-medium leading-5 text-admin-text">
                            {post.imageAlt}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-admin-muted">
                            <span className="inline-flex items-center gap-1.5">
                                <Heart size={14} strokeWidth={1.7} />
                                {formatEngagement(post.likeCount)}
                            </span>

                            <span className="inline-flex items-center gap-1.5">
                                <MessageCircle size={14} strokeWidth={1.7} />
                                {formatEngagement(post.commentCount)}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Error */}
                {(error || isProtected) && (
                    <div
                        role="alert"
                        className="mt-4 flex items-start gap-2.5 rounded-xl border border-admin-danger/20
                            bg-admin-rose/50 px-4 py-3 text-sm text-admin-danger"
                    >
                        <AlertCircle
                            size={17}
                            className="mt-0.5 shrink-0"
                        />
                        {error || "At least one published post is required."}
                    </div>
                )}
            </div>

            {/* Footer */}
            <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-admin-border bg-admin-bg/50
                px-6 py-5 sm:px-7"
            >
                <button
                    ref={cancelRef}
                    type="button"
                    disabled={isSubmitting}
                    onClick={onCancel}
                    className="h-11 cursor-pointer rounded-xl border border-admin-border bg-admin-card
                        px-5 text-sm font-medium text-admin-text transition-colors duration-200
                        hover:bg-admin-sidebar disabled:opacity-50"
                >
                    Cancel
                </button>

                <button
                    type="button"
                    disabled={!canManageContent || isSubmitting || isProtected}
                    onClick={handleConfirm}
                    className={`inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl
                        px-5 text-sm font-medium text-white shadow-sm transition-all duration-200
                        motion-safe:enabled:active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50
                        ${isDelete
                            ? "bg-[#B54B4B] enabled:hover:bg-[#A13E3E]"
                            : "bg-admin-primary enabled:hover:bg-admin-primary-hover"
                        }`}
                >
                    {isSubmitting ? (
                        <LoaderCircle
                            size={17}
                            className="motion-safe:animate-spin"
                        />
                    ) : (
                        <Icon size={16} strokeWidth={1.8} />
                    )}

                    {isSubmitting
                        ? config.loadingText
                        : config.buttonText}
                </button>
            </footer>
        </dialog>
    );
};
