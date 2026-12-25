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
import type { AdminFeature } from "../../../types/banner";

type Props = {
    features: AdminFeature[];
    featureToDelete: AdminFeature | null;
    busy: boolean;
    error: string | null;
    onCancel: () => void;
    onConfirm: (ids: number[]) => void;
};

type ItemProps = {
    feature: AdminFeature;
    index: number;
    total: number;
    disabled: boolean;
    onMove: (index: number, direction: -1 | 1) => void;
};

// Reorder item
const FeatureOrderItem = ({
    feature,
    index,
    total,
    disabled,
    onMove,
}: ItemProps) => {
    const controls = useDragControls();

    const arrowClass = `flex size-8 cursor-pointer items-center justify-center rounded-lg border border-admin-border
        bg-admin-card text-admin-muted transition-colors enabled:hover:bg-admin-primary-light
        enabled:hover:text-admin-primary disabled:cursor-not-allowed disabled:opacity-30`;

    return (
        <Reorder.Item
            value={feature}
            dragListener={false}
            dragControls={controls}
            whileDrag={{
                scale: 1.015,
                zIndex: 10,
                boxShadow: "0 12px 28px rgba(35,47,50,0.12)",
            }}
            className="relative flex items-center gap-3 rounded-xl border border-admin-border bg-admin-card 
                p-3 sm:gap-4"
        >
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

            <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-[#182426] p-2 sm:w-20">
                <img
                    src={feature.logo}
                    alt={feature.logoAlt}
                    draggable={false}
                    className="max-h-full w-full object-contain invert"
                />
            </div>

            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-admin-text">
                    {feature.title}
                </p>

                <p className={`mt-1 text-xs font-medium ${
                    feature.isPublished
                        ? "text-admin-success"
                        : "text-admin-warning"
                    }`}
                >
                    {feature.isPublished ? "Published" : "Draft"}
                </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
                <button
                    type="button"
                    disabled={disabled || index === 0}
                    onClick={() => onMove(index, -1)}
                    aria-label={`Move ${feature.title} up`}
                    className={arrowClass}
                >
                    <ArrowUp size={15} strokeWidth={1.8} />
                </button>

                <button
                    type="button"
                    disabled={disabled || index === total - 1}
                    onClick={() => onMove(index, 1)}
                    aria-label={`Move ${feature.title} down`}
                    className={arrowClass}
                >
                    <ArrowDown size={15} strokeWidth={1.8} />
                </button>
            </div>
        </Reorder.Item>
    );
};

// Feature action dialog
export const FeatureActionDialog = ({
    features,
    featureToDelete,
    busy,
    error,
    onCancel,
    onConfirm,
}: Props) => {
    const { canManageContent } = useAuth();

    const dialogRef = useRef<HTMLDialogElement>(null);
    const cancelRef = useRef<HTMLButtonElement>(null);

    const reduceMotion = useReducedMotion();

    const [ordered, setOrdered] = useState<AdminFeature[]>(
        () => [...features]
    );

    const deleting = Boolean(featureToDelete);
    const hasChanges = ordered.some(
        (feature, index) => feature.id !== features[index]?.id
    );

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

    // Move feature using arrow buttons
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
            aria-labelledby="feature-action-title"
            aria-describedby="feature-action-description"
            aria-busy={busy}
            onCancel={(event) => {
                event.preventDefault();

                if (!busy) onCancel();
            }}
            className={`m-auto max-h-[90dvh] w-[calc(100%-2rem)]
                overflow-y-auto rounded-3xl border border-admin-border
                bg-admin-card p-0 text-admin-text
                shadow-[0_24px_80px_-16px_rgba(35,47,50,0.25)]
                backdrop:bg-black/30 backdrop:backdrop-blur-[4px]
                ${deleting ? "max-w-[460px]" : "max-w-[640px]"}`}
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
                    className="grid size-9 cursor-pointer place-items-center rounded-xl text-admin-muted 
                        transition-colors hover:bg-admin-sidebar disabled:opacity-40"
                >
                    <X size={19} strokeWidth={1.7} />
                </button>
            </div>

            {/* Content */}
            <div className="px-6 pt-5 pb-6 sm:px-7">
                <h2
                    id="feature-action-title"
                    className="text-xl font-semibold tracking-tight text-admin-text sm:text-2xl"
                >
                    {deleting
                        ? "Delete Feature Section?"
                        : "Reorder Feature Sections"}
                </h2>

                <p
                    id="feature-action-description"
                    className="mt-2 text-sm leading-6 text-admin-muted"
                >
                    {deleting
                        ? "This feature will be permanently removed from your collection."
                        : "Drag the sections or use the arrow buttons to arrange their homepage display order."}
                </p>

                {featureToDelete ? (
                    <>
                        <div className="mt-5 flex items-center gap-4 rounded-2xl border border-admin-border 
                            bg-admin-bg/80 p-4"
                        >
                            <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-xl 
                                bg-[#182426] p-2.5"
                            >
                                <img
                                    src={featureToDelete.logo}
                                    alt={featureToDelete.logoAlt}
                                    className="max-h-full w-full object-contain invert"
                                />
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold">
                                    {featureToDelete.title}
                                </p>

                                <p className="mt-1 text-xs text-admin-muted">
                                    {featureToDelete.isPublished
                                        ? "Published"
                                        : "Draft"}
                                </p>
                            </div>

                            <span className="text-xs font-medium tabular-nums text-admin-muted">
                                #{String(featureToDelete.displayOrder).padStart(2, "0")}
                            </span>
                        </div>

                        <p className="mt-4 text-xs leading-5 text-admin-muted">
                            This action cannot be undone. The associated media files will remain in your media library.
                        </p>
                    </>
                ) : (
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
                            {ordered.map((feature, index) => (
                                <FeatureOrderItem
                                    key={feature.id}
                                    feature={feature}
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
                            {ordered.map((feature) => feature.title).join(", ")}
                        </p>
                    </div>
                )}

                {error && (
                    <div
                        role="alert"
                        className="mt-5 flex items-start gap-2.5 rounded-xl border border-admin-danger/15 
                            bg-admin-danger/5 px-4 py-3 text-sm text-admin-danger"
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
                    Try rearranging the feature sections.
                    Your changes will only be visible in this preview.
                </DemoNotice>
            )}

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-admin-border 
                bg-admin-bg/60 px-6 py-5 sm:px-7"
            >
                {!deleting && hasChanges && (
                    <button
                        type="button"
                        disabled={busy}
                        onClick={() => setOrdered([...features])}
                        className="flex cursor-pointer items-center gap-2 text-[13px] font-medium 
                            text-admin-muted transition-colors hover:text-admin-primary disabled:opacity-40"
                    >
                        <RotateCcw size={15} strokeWidth={1.7} />
                        Reset order
                    </button>
                )}

                <div className="ml-auto flex items-center gap-3">
                    <button
                        ref={cancelRef}
                        type="button"
                        disabled={busy}
                        onClick={onCancel}
                        className="h-11 cursor-pointer rounded-xl border border-admin-border bg-admin-card px-4
                            text-sm font-medium text-admin-text transition-colors hover:bg-admin-sidebar
                            disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        disabled={!canManageContent || busy || (!deleting && !hasChanges)}
                        title={
                            !canManageContent
                                ? "Saving changes is disabled in demo mode"
                                : undefined
                        }
                        onClick={() => {
                            if (!canManageContent || busy)  return;

                            onConfirm(ordered.map((feature) => feature.id));
                        }}
                        className={`inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm
                            font-medium text-white shadow-sm transition-all duration-200 disabled:cursor-not-allowed
                            disabled:opacity-50 sm:px-5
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
                            <Trash2 size={16} strokeWidth={1.8} />
                        ) : (
                            <Check size={17} strokeWidth={1.8} />
                        )}

                        {busy
                            ? deleting
                                ? "Deleting…"
                                : "Saving…"
                            : deleting
                                ? "Delete feature"
                                : "Save order"}
                    </button>
                </div>
            </div>
        </dialog>
    );
};
