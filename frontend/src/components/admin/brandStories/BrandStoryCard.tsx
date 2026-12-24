import { useState } from "react";

import { BrandStoryActionsMenu } from "./BrandStoryActionsMenu";

import {
    ArrowUpRight,
    ImageOff,
    Link2,
    Pencil,
    RefreshCw,
} from "lucide-react";

import {
    motion,
    useReducedMotion,
} from "framer-motion";

import type {
    AdminBrandStory,
} from "../../../types/brandStory";

type Props = {
    story: AdminBrandStory;
    index: number;
    publishedCount: number;
    disabled: boolean;
    onEdit: (story: AdminBrandStory) => void;
    onToggle: () => void;
    onDuplicate: () => void;
    onDelete: () => void;
};

export const BrandStoryCard = ({
    story,
    index,
    publishedCount,
    disabled,
    onEdit,
    onToggle,
    onDuplicate,
    onDelete,
}: Props) => {
    const reduceMotion = useReducedMotion();

    const [imageState, setImageState] = useState<"loading" | "loaded" | "error">("loading");

    return (
        <motion.article
            initial={reduceMotion ? false : {
                opacity: 0,
                y: 10,
            }}
            animate={{
                opacity: 1,
                y: 0,
            }}
            transition={{
                duration: 0.35,
                delay: reduceMotion ? 0 : Math.min(index, 5) * 0.05,
                ease: [0.22, 1, 0.36, 1],
            }}
            className="group flex min-w-0 flex-col rounded-2xl border border-admin-border bg-admin-card
                shadow-admin-card transition-shadow duration-300 hover:shadow-md"
        >
            {/* Image preview */}
            <div className="relative aspect-video overflow-hidden rounded-t-2xl bg-admin-sidebar">
                {imageState === "loading" && (
                    <div className="absolute inset-0 bg-admin-sidebar motion-safe:animate-pulse" />
                )}

                {imageState === "error" ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-admin-muted">
                        <ImageOff size={26} strokeWidth={1.5} />

                        <span className="text-xs">
                            Image unavailable
                        </span>

                        <button
                            type="button"
                            onClick={() => setImageState("loading")}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-admin-card 
                                px-3 py-1.5 text-xs font-medium text-admin-primary transition-colors
                                hover:bg-admin-primary-light"
                        >
                            <RefreshCw size={13} strokeWidth={1.8} />
                            Retry
                        </button>
                    </div>
                ) : (
                    <img
                        src={story.image}
                        alt={story.imageAlt}
                        loading="lazy"
                        onLoad={() => setImageState("loaded")}
                        onError={() => setImageState("error")}
                        className={`h-full w-full object-cover transition-[opacity,transform] duration-500
                            motion-safe:group-hover:scale-105 ${imageState === "loaded" ? "opacity-100" : "opacity-0"}`}
                    />
                )}

                {/* Publication badge */}
                <div className="absolute top-3.5 left-3.5">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold
                        shadow-sm backdrop-blur-md
                        ${story.isPublished
                            ? "bg-[#E8F3EB]/95 text-[#356849]"
                            : "bg-[#FFF4DF]/95 text-[#8A622E]"
                        }`}
                    >
                        <span className={`size-1.5 rounded-full
                            ${story.isPublished
                                ? "bg-admin-success"
                                : "bg-admin-warning"
                            }`}
                        />
                        {story.isPublished ? "Published" : "Draft"}
                    </span>
                </div>

                {/* Display position */}
                {story.isPublished && story.displayOrder !== null && (
                    <span
                        aria-label={`Display position ${story.displayOrder}`}
                        className="absolute top-3.5 right-3.5 rounded-lg bg-black/45 px-2.5 py-1.5 text-xs font-medium
                            text-white tabular-nums backdrop-blur-md"
                    >
                        #{String(story.displayOrder).padStart(2, "0")}
                    </span>
                )}
            </div>

            {/* Story content */}
            <div className="flex flex-1 flex-col p-5">
                <h3
                    title={story.title}
                    className="truncate text-lg font-semibold tracking-tight text-admin-text"
                >
                    {story.title}
                </h3>

                <p
                    title={story.imageAlt}
                    className="mt-1.5 truncate text-[13px] text-admin-muted"
                >
                    {story.imageAlt}
                </p>

                {/* Button and actions */}
                <div className="mt-auto pt-5">
                    <div className="flex min-w-0 items-center justify-between gap-3 border-t border-admin-border pt-4">
                        <div className="flex min-w-0 items-center gap-2">
                            <ArrowUpRight
                                size={16}
                                strokeWidth={1.7}
                                className="shrink-0 text-admin-primary"
                            />

                            <span className="truncate text-[13px] font-medium text-admin-primary">
                                {story.buttonText}
                            </span>

                            <span
                                title={story.buttonUrl ?? "No destination configured"}
                                className={`hidden shrink-0 items-center gap-1.5
                                    rounded-lg px-2 py-1.5 text-[11px] font-medium sm:inline-flex
                                    ${story.buttonUrl
                                        ? "bg-admin-primary-light text-admin-primary"
                                        : "bg-admin-sidebar text-admin-muted"
                                    }`}
                            >
                                <Link2 size={13} strokeWidth={1.8} />

                                {story.buttonUrl ? "Linked" : "No link"}
                            </span>
                        </div>

                        {/* Management actions */}
                        <div className="flex shrink-0 items-center gap-2">
                            <button
                                type="button"
                                disabled={disabled}
                                onClick={() => onEdit(story)}
                                aria-label={`Edit ${story.title}`}
                                title="Edit story"
                                className="flex size-9 cursor-pointer items-center
                                    justify-center rounded-lg border border-admin-border
                                    text-admin-muted transition-colors duration-200
                                    enabled:hover:bg-admin-primary-light
                                    enabled:hover:text-admin-primary
                                    disabled:cursor-wait disabled:opacity-50
                                    focus-visible:outline-2 focus-visible:outline-offset-2
                                    focus-visible:outline-admin-primary"
                            >
                                <Pencil size={16} strokeWidth={1.7} />
                            </button>

                            <BrandStoryActionsMenu
                                story={story}
                                publishedCount={publishedCount}
                                disabled={disabled}
                                onToggle={onToggle}
                                onDuplicate={onDuplicate}
                                onDelete={onDelete}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </motion.article>
    );
};
