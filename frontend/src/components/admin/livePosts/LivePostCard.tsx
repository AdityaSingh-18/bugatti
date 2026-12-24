import { useState } from "react";

import {
    Heart,
    ImageOff,
    MessageCircle,
    Pencil,
} from "lucide-react";

import {
    motion,
    useReducedMotion,
} from "framer-motion";

import { formatEngagement } from "../../../lib/formatEngagement";

import type { AdminLivePost } from "../../../types/livePost";

type Props = {
    post: AdminLivePost;
    index: number;
    disabled: boolean;
    onEdit: (post: AdminLivePost) => void;
};

export const LivePostCard = ({
    post,
    index,
    disabled,
    onEdit,
}: Props) => {
    const reduceMotion = useReducedMotion();

    const [failedImage, setFailedImage] = useState<string | null>(null);

    const imageFailed = failedImage === post.image;

    return (
        <motion.article
            initial={reduceMotion ? false : {
                opacity: 0,
                y: 12,
            }}
            animate={{
                opacity: 1,
                y: 0,
            }}
            transition={{
                duration: 0.4,
                delay: reduceMotion
                    ? 0
                    : Math.min(index, 6) * 0.045,
                ease: [0.22, 1, 0.36, 1],
            }}
            className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-admin-border
                bg-admin-card shadow-admin-card transition-[border-color,box-shadow]
                duration-300 hover:border-admin-primary/25 hover:shadow-md"
        >
            {/* Post image */}
            <div className="relative m-2.5 mb-0 aspect-[4/3] overflow-hidden rounded-xl bg-admin-sidebar">
                {imageFailed ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-3">
                        <div className="flex size-12 items-center justify-center rounded-2xl bg-admin-card
                            text-admin-muted shadow-sm"
                        >
                            <ImageOff size={22} strokeWidth={1.6} />
                        </div>

                        <p className="text-xs font-medium text-admin-muted">
                            Image unavailable
                        </p>

                        <button
                            type="button"
                            onClick={() => setFailedImage(null)}
                            className="cursor-pointer text-xs font-medium text-admin-primary underline underline-offset-4"
                        >
                            Retry
                        </button>
                    </div>
                ) : (
                    <img
                        src={post.image}
                        alt={post.imageAlt}
                        loading="lazy"
                        decoding="async"
                        onError={() => setFailedImage(post.image)}
                        className="h-full w-full object-cover object-center transition-transform duration-700 ease-out
                            motion-safe:group-hover:scale-[1.04]"
                    />
                )}

                {/* Image overlay */}
                {!imageFailed && (
                    <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/20 via-transparent
                        to-transparent"
                    />
                )}

                {/* Publication status */}
                <div className="absolute top-3 left-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/40
                        bg-admin-card/95 px-3 py-1.5 text-[11px] font-medium text-admin-text shadow-sm
                        backdrop-blur-md"
                    >
                        <span
                            className={`size-1.5 rounded-full
                                ${post.isPublished
                                    ? "bg-admin-success"
                                    : "bg-admin-muted/60"
                                }`}
                        />
                        {post.isPublished ? "Published" : "Draft"}
                    </span>
                </div>

                {/* Display order */}
                {post.isPublished && post.displayOrder !== null && (
                    <div className="absolute top-3 right-3">
                        <span className="inline-flex h-7 min-w-8 items-center justify-center rounded-lg
                            border border-white/15 bg-black/35 px-2 text-xs font-medium tabular-nums
                            text-white backdrop-blur-md"
                        >
                            {String(post.displayOrder).padStart(2, "0")}
                        </span>
                    </div>
                )}
            </div>

            {/* Post details */}
            <div className="flex flex-1 flex-col justify-between gap-4 px-5 pt-4 pb-5">
                {/* Post description and actions */}
                <div className="flex items-start justify-between gap-3">
                    <h3
                        title={post.imageAlt}
                        className="min-w-0 flex-1 line-clamp-2 wrap-anywhere text-[15px] leading-6 
                            font-semibold tracking-tight text-admin-text"
                    >
                        {post.imageAlt}
                    </h3>

                    <button
                        type="button"
                        disabled={disabled}
                        onClick={() => onEdit(post)}
                        aria-label={`Edit ${post.imageAlt}`}
                        title="Edit post"
                        className="flex size-9 shrink-0 cursor-pointer
                            items-center justify-center rounded-lg
                            border border-admin-border text-admin-muted
                            transition-colors duration-200
                            enabled:hover:bg-admin-primary-light
                            enabled:hover:text-admin-primary
                            disabled:cursor-wait disabled:opacity-50
                            focus-visible:outline-2
                            focus-visible:outline-offset-2
                            focus-visible:outline-admin-primary"
                    >
                        <Pencil size={16} strokeWidth={1.7} />
                    </button>
                </div>

                {/* Engagement */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-admin-border pt-4">
                    {/* Likes */}
                    <div
                        className="flex items-center gap-2"
                        title={`${post.likeCount.toLocaleString("en-US")} likes`}
                    >
                        <div className="flex size-8 items-center justify-center rounded-lg bg-admin-rose text-[#A15F58]">
                            <Heart size={16} strokeWidth={1.8} />
                        </div>

                        <div className="flex flex-col gap-0.5">
                            <span className="text-[13px] font-semibold tabular-nums text-admin-text">
                                {formatEngagement(post.likeCount)}
                            </span>

                            <span className="text-[11px] text-admin-muted">
                                Likes
                            </span>
                        </div>
                    </div>

                    {/* Divider */}
                    <div
                        aria-hidden="true"
                        className="h-7 w-px bg-admin-border"
                    />

                    {/* Comments */}
                    <div
                        className="flex items-center gap-2"
                        title={`${post.commentCount.toLocaleString("en-US")} comments`}
                    >
                        <div className="flex size-8 items-center justify-center rounded-lg bg-admin-primary-light 
                            text-admin-primary"
                        >
                            <MessageCircle size={16} strokeWidth={1.8} />
                        </div>

                        <div className="flex flex-col gap-0.5">
                            <span className="text-[13px] font-semibold tabular-nums text-admin-text">
                                {formatEngagement(post.commentCount)}
                            </span>

                            <span className="text-[11px] text-admin-muted">
                                Comments
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </motion.article>
    );
};
