import {
    useLayoutEffect,
    useRef,
    useState,
} from "react";

import {
    AlertCircle,
    ArrowDown,
    ArrowDownUp,
    ArrowUp,
    Check,
    GripVertical,
    LoaderCircle,
    RotateCcw,
    Trash2,
    X,
} from "lucide-react";

import {
    Reorder,
    useDragControls,
    useReducedMotion,
} from "framer-motion";

import { DemoNotice } from "../auth/DemoNotice";

import { useAuth } from "../../../hooks/useAuth";

import type {
    AdminBrandStory,
} from "../../../types/brandStory";

type Props = {
    stories: AdminBrandStory[];
    storyToDelete: AdminBrandStory | null;
    busy: boolean;
    error: string | null;
    onCancel: () => void;
    onConfirm: (ids: number[]) => void;
};

type ItemProps = {
    story: AdminBrandStory;
    index: number;
    total: number;
    disabled: boolean;
    onMove: (index: number, direction: -1 | 1) => void;
};

// Reorder item
const StoryOrderItem = ({
    story,
    index,
    total,
    disabled,
    onMove,
}: ItemProps) => {
    const controls = useDragControls();
    const reduceMotion = useReducedMotion();

    const arrowClass = `flex size-8 cursor-pointer items-center justify-center rounded-lg border border-admin-border
        bg-admin-card text-admin-muted transition-colors enabled:hover:bg-admin-primary-light
        enabled:hover:text-admin-primary disabled:cursor-not-allowed disabled:opacity-30`;

    return (
        <Reorder.Item
            value={story}
            dragListener={false}
            dragControls={controls}
            whileDrag={{
                scale: reduceMotion ? 1 : 1.015,
                zIndex: 10,
                boxShadow: "0 12px 28px rgba(35,47,50,0.12)",
            }}
            className="relative flex items-center gap-2 rounded-xl border border-admin-border bg-admin-card p-3 sm:gap-4"
        >
            {/* Drag handle */}
            <div
                aria-hidden="true"
                onPointerDown={(event) => {
                    if (!disabled) {
                        controls.start(event);
                    }
                }}
                className="flex h-10 w-5 shrink-0 cursor-grab touch-none items-center justify-center
                    text-admin-muted/60 active:cursor-grabbing"
            >
                <GripVertical size={19} strokeWidth={1.7} />
            </div>

            <span className="hidden text-xs font-semibold tabular-nums text-admin-muted sm:block">
                {String(index + 1).padStart(2, "0")}
            </span>

            <img
                src={story.image}
                alt={story.imageAlt}
                draggable={false}
                className="hidden h-12 w-20 shrink-0 rounded-lg bg-admin-sidebar object-cover sm:block"
            />

            <div className="min-w-0 flex-1">
                <p
                    title={story.title}
                    className="truncate text-sm font-medium text-admin-text"
                >
                    {story.title}
                </p>

                <p className="mt-1 text-xs text-admin-muted">
                    Position {index + 1}
                </p>
            </div>

            {/* Arrow controls */}
            <div className="flex shrink-0 items-center gap-1.5">
                <button
                    type="button"
                    disabled={disabled || index === 0}
                    onClick={() => onMove(index, -1)}
                    aria-label={`Move ${story.title} up`}
                    className={arrowClass}
                >
                    <ArrowUp size={15} strokeWidth={1.8} />
                </button>

                <button
                    type="button"
                    disabled={disabled || index === total - 1}
                    onClick={() => onMove(index, 1)}
                    aria-label={`Move ${story.title} down`}
                    className={arrowClass}
                >
                    <ArrowDown size={15} strokeWidth={1.8} />
                </button>
            </div>
        </Reorder.Item>
    );
};

// Management dialog
export const BrandStoryActionDialog = ({
    stories,
    storyToDelete,
    busy,
    error,
    onCancel,
    onConfirm,
}: Props) => {
    const { canManageContent } = useAuth();

    const dialogRef = useRef<HTMLDialogElement>(null);
    const cancelRef = useRef<HTMLButtonElement>(null);

    const reduceMotion = useReducedMotion();

    const [ordered, setOrdered] = useState<AdminBrandStory[]>(
        () => [...stories]
    );

    const deleting = Boolean(storyToDelete);

    const hasChanges = ordered.some(
        (story, index) => story.id !== stories[index]?.id
    );

    // Open dialog
    useLayoutEffect(() => {
        const dialog = dialogRef.current!;

        dialog.showModal();

        cancelRef.current?.focus();

        if (!reduceMotion) {
            dialog.animate(
                [
                    {
                        opacity: 0,
                        transform: "translateY(10px) scale(0.97)",
                    },
                    {
                        opacity: 1,
                        transform: "translateY(0) scale(1)",
                    },
                ],
                {
                    duration: 240,
                    easing: "cubic-bezier(.22,1,.36,1)",
                }
            );
        }

        return () => dialog.close();
    }, [reduceMotion]);

    // Move story using arrow controls
    const handleMove = (
        index: number,
        direction: -1 | 1
    ) => {
        if (busy)  return;

        const target = index + direction;
        if (target < 0 || target >= ordered.length)  return;

        const updated = [...ordered];
        const [item] = updated.splice(index, 1);
        updated.splice(target, 0, item);

        setOrdered(updated);
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="story-action-title"
            aria-describedby="story-action-description"
            aria-busy={busy}
            onCancel={(event) => {
                event.preventDefault();

                if (!busy) onCancel();
            }}
            className={`m-auto max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-3xl border border-admin-border
                bg-admin-card p-0 text-admin-text shadow-[0_24px_80px_-16px_rgba(35,47,50,0.25)]
                backdrop:bg-black/30 backdrop:backdrop-blur-[4px] ${deleting ? "max-w-[460px]" : "max-w-[640px]"}`}
        >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 px-6 pt-6 sm:px-7">
                <div className={`flex size-12 items-center justify-center rounded-2xl
                    ${deleting
                        ? "bg-admin-rose text-admin-danger"
                        : "bg-admin-primary-light text-admin-primary"
                    }`}
                >
                    {deleting ? (
                        <Trash2 size={22} strokeWidth={1.7} />
                    ) : (
                        <ArrowDownUp size={22} strokeWidth={1.7} />
                    )}
                </div>

                <button
                    type="button"
                    disabled={busy}
                    onClick={onCancel}
                    aria-label="Close dialog"
                    className="grid size-9 cursor-pointer place-items-center rounded-xl text-admin-muted transition-colors
                        hover:bg-admin-sidebar disabled:opacity-40"
                >
                    <X size={19} strokeWidth={1.7} />
                </button>
            </div>

            {/* Content */}
            <div className="px-6 pt-5 pb-6 sm:px-7">
                <h2
                    id="story-action-title"
                    className="text-xl font-semibold tracking-tight text-admin-text sm:text-2xl"
                >
                    {deleting
                        ? "Delete Brand Story?"
                        : "Reorder Brand Stories"}
                </h2>

                <p
                    id="story-action-description"
                    className="mt-2 text-sm leading-6 text-admin-muted"
                >
                    {deleting
                        ? "This story will be permanently removed from your collection."
                        : "Drag stories or use the arrows to arrange their order on the homepage."}
                </p>

                {storyToDelete ? (
                    <>
                        {/* Delete preview */}
                        <div className="mt-5 flex items-center gap-4 rounded-2xl border border-admin-border
                            bg-admin-bg/80 p-4">

                            <img
                                src={storyToDelete.image}
                                alt={storyToDelete.imageAlt}
                                className="h-14 w-20 shrink-0 rounded-xl bg-admin-sidebar object-cover"
                            />

                            <div className="min-w-0 flex-1">
                                <p
                                    title={storyToDelete.title}
                                    className="truncate text-sm font-semibold"
                                >
                                    {storyToDelete.title}
                                </p>

                                <p className={`mt-1 text-xs font-medium
                                    ${storyToDelete.isPublished
                                        ? "text-admin-success"
                                        : "text-admin-warning"
                                    }`}
                                >
                                    {storyToDelete.isPublished
                                        ? "Published"
                                        : "Draft"}
                                </p>
                            </div>
                        </div>

                        <p className="mt-4 text-xs leading-5 text-admin-muted">
                            This action cannot be undone. The associated image will remain in your media library.
                        </p>
                    </>
                ) : (
                    /* Reorder collection */
                    <div
                        inert={busy}
                        className="mt-5"
                    >
                        <Reorder.Group
                            axis="y"
                            values={ordered}
                            onReorder={(items) => {
                                if (!busy) setOrdered(items);
                            }}
                            className="flex flex-col gap-3"
                        >
                            {ordered.map((story, index) => (
                                <StoryOrderItem
                                    key={story.id}
                                    story={story}
                                    index={index}
                                    total={ordered.length}
                                    disabled={busy}
                                    onMove={handleMove}
                                />
                            ))}
                        </Reorder.Group>

                        <p
                            className="sr-only"
                            aria-live="polite"
                        >
                            {ordered.map((story) => story.title).join(", ")}
                        </p>
                    </div>
                )}

                {/* API error */}
                {error && (
                    <div
                        role="alert"
                        className="mt-5 flex items-start gap-2.5 rounded-xl border border-admin-danger/15 bg-admin-danger/5
                            px-4 py-3 text-sm text-admin-danger"
                    >
                        <AlertCircle
                            size={17}
                            className="mt-0.5 shrink-0"
                        />
                        {error}
                    </div>
                )}
            </div>

            {!deleting && (
                <DemoNotice className="mx-6 mb-4 shrink-0 sm:mx-7">
                    Try rearranging the Brand Stories.
                    Changes will be discarded when you close this dialog.
                </DemoNotice>
            )}

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-admin-border bg-admin-bg/60
                px-6 py-5 sm:px-7">
                {!deleting && hasChanges && (
                    <button
                        type="button"
                        disabled={busy}
                        onClick={() => setOrdered([...stories])}
                        className="flex cursor-pointer items-center gap-2 text-[13px] font-medium text-admin-muted
                            transition-colors hover:text-admin-primary disabled:opacity-40"
                    >
                        <RotateCcw size={15} strokeWidth={1.7} />
                        Reset order
                    </button>
                )}

                <div className="ml-auto flex flex-wrap items-center gap-3">
                    <button
                        ref={cancelRef}
                        type="button"
                        disabled={busy}
                        onClick={onCancel}
                        className="h-11 cursor-pointer rounded-xl border border-admin-border bg-admin-card
                            px-4 text-sm font-medium text-admin-text transition-colors hover:bg-admin-sidebar
                            disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        disabled={
                            !canManageContent ||
                            busy ||
                            (!deleting && !hasChanges)
                        }
                        title={
                            !canManageContent
                                ? "Saving changes is disabled in demo mode"
                                : undefined
                        }
                        onClick={() => {
                            if (!canManageContent || busy)  return;

                            onConfirm(
                                ordered.map((story) => story.id)
                            );
                        }}
                        className={`inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm
                            font-medium text-white shadow-sm transition-all duration-200 sm:px-5
                            disabled:cursor-not-allowed disabled:opacity-50
                            ${deleting
                                ? "bg-admin-danger enabled:hover:brightness-95"
                                : "bg-admin-primary enabled:hover:bg-admin-primary-hover"
                            }`}
                    >
                        {busy ? (
                            <LoaderCircle
                                size={17}
                                className="motion-safe:animate-spin"
                            />
                        ) : deleting ? (
                            <Trash2 size={16} strokeWidth={1.7} />
                        ) : (
                            <Check size={17} strokeWidth={1.7} />
                        )}

                        {busy
                            ? deleting
                                ? "Deleting..."
                                : "Saving..."
                            : deleting
                                ? "Delete story"
                                : "Save order"}
                    </button>
                </div>
            </div>
        </dialog>
    );
};
