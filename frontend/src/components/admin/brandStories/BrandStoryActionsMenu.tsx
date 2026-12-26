import {
    useEffect,
    useRef,
    useState,
} from "react";

import {
    Copy,
    Ellipsis,
    Eye,
    EyeOff,
    Trash2,
} from "lucide-react";

import {
    AnimatePresence,
    motion,
    useReducedMotion,
} from "framer-motion";

import { useAuth } from "../../../hooks/useAuth";

import {
    MAX_PUBLISHED_STORIES,
    type AdminBrandStory,
} from "../../../types/brandStory";

type Props = {
    story: AdminBrandStory;
    publishedCount: number;
    disabled: boolean;
    onToggle: () => void;
    onDuplicate: () => void;
    onDelete: () => void;
};

export const BrandStoryActionsMenu = ({
    story,
    publishedCount,
    disabled,
    onToggle,
    onDuplicate,
    onDelete,
}: Props) => {
    const { canManageContent } = useAuth();

    const [isOpen, setIsOpen] = useState(false);

    const menuRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);

    const reduceMotion = useReducedMotion();

    const isLastPublished = story.isPublished && publishedCount <= 1;
    const limitReached = !story.isPublished && publishedCount >= MAX_PUBLISHED_STORIES;
    const canToggle = !isLastPublished && !limitReached;

    // Close menu on outside interaction
    useEffect(() => {
        if (!isOpen)  return;

        const handleOutside = (event: Event) => {
            if (
                event.target instanceof Node &&
                !menuRef.current?.contains(event.target)
            ) {
                setIsOpen(false);
            }
        };

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsOpen(false);

                buttonRef.current?.focus();
            }
        };

        document.addEventListener("pointerdown", handleOutside);
        document.addEventListener("focusin", handleOutside);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("pointerdown", handleOutside);
            document.removeEventListener("focusin", handleOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [isOpen]);

    const handleAction = (action: () => void) => {
        if (!canManageContent || disabled)  return;

        setIsOpen(false);

        buttonRef.current?.focus();

        action();
    };

    const itemClass = `flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px]
        font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-40`;

    return (
        <div
            ref={menuRef}
            className="relative shrink-0"
        >
            <button
                ref={buttonRef}
                type="button"
                disabled={disabled}
                aria-label={`More actions for ${story.title}`}
                aria-expanded={isOpen && !disabled}
                onClick={() => setIsOpen((previous) => !previous)}
                className={`flex size-9 cursor-pointer items-center justify-center rounded-lg border transition-colors
                    duration-200 disabled:cursor-wait disabled:opacity-50
                    ${isOpen
                        ? "border-admin-primary/20 bg-admin-primary-light text-admin-primary"
                        : "border-admin-border text-admin-muted hover:bg-admin-sidebar hover:text-admin-primary"
                    }`}
            >
                <Ellipsis size={19} strokeWidth={1.8} />
            </button>

            <AnimatePresence>
                {isOpen && !disabled && (
                    <motion.div
                        initial={reduceMotion ? false : {
                            opacity: 0,
                            y: 6,
                            scale: 0.97,
                        }}
                        animate={{
                            opacity: 1,
                            y: 0,
                            scale: 1,
                        }}
                        exit={{
                            opacity: 0,
                            y: reduceMotion ? 0 : 4,
                            scale: reduceMotion ? 1 : 0.98,
                        }}
                        transition={{
                            duration: reduceMotion ? 0 : 0.16,
                            ease: "easeOut",
                        }}
                        className="absolute right-0 bottom-full z-30 mb-2 w-52 origin-bottom-right rounded-2xl
                            border border-admin-border bg-admin-card p-1.5 shadow-[0_12px_35px_rgba(35,47,50,0.12)]"
                    >
                        {/* Publication */}
                        <button
                            type="button"
                            disabled={!canManageContent || !canToggle}
                            title={
                                !canManageContent
                                    ? "Publication changes are disabled in demo mode"
                                    : undefined
                            }
                            onClick={() => handleAction(onToggle)}
                            className={`${itemClass} text-admin-text enabled:hover:bg-admin-sidebar`}
                        >
                            {story.isPublished ? (
                                <EyeOff
                                    size={17}
                                    strokeWidth={1.7}
                                    className="text-admin-muted"
                                />
                            ) : (
                                <Eye
                                    size={17}
                                    strokeWidth={1.7}
                                    className="text-admin-success"
                                />
                            )}

                            {story.isPublished ? "Unpublish" : "Publish"}
                        </button>

                        {/* Duplicate */}
                        <button
                            type="button"
                            disabled={!canManageContent}
                            title={
                                !canManageContent
                                    ? "Duplicating stories is disabled in demo mode"
                                    : undefined
                            }
                            onClick={() => handleAction(onDuplicate)}
                            className={`${itemClass} text-admin-text enabled:hover:bg-admin-sidebar`}
                        >
                            <Copy
                                size={17}
                                strokeWidth={1.7}
                                className="text-admin-muted"
                            />
                            Duplicate
                        </button>

                        <div className="mx-2 my-1.5 h-px bg-admin-border" />

                        {/* Delete */}
                        <button
                            type="button"
                            disabled={!canManageContent || isLastPublished}
                            title={
                                !canManageContent
                                    ? "Deleting stories is disabled in demo mode"
                                    : undefined
                            }
                            onClick={() => handleAction(onDelete)}
                            className={`${itemClass} text-admin-danger enabled:hover:bg-admin-danger/10`}
                        >
                            <Trash2 size={17} strokeWidth={1.7} />
                            Delete
                        </button>

                        {/* Management restrictions */}
                        {!canManageContent ? (
                            <p className="px-3 pt-2 pb-2 text-[11px] leading-4 text-admin-muted">
                                These actions are unavailable in demo mode.
                            </p>
                        ) : (isLastPublished || limitReached) ? (
                            <p className="px-3 pt-2 pb-2 text-[11px] leading-4 text-admin-muted">
                                {isLastPublished
                                    ? "Publish another story before removing this one."
                                    : "Unpublish a story to make room on the homepage."}
                            </p>
                        ) : null}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
