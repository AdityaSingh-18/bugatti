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
    LoaderCircle,
    RotateCcw,
    X,
} from "lucide-react";

import {
    Reorder,
    useDragControls,
    useReducedMotion,
} from "framer-motion";

import { reorderAdminQuotes } from "../../../services/quotes.service";

import { useAuth } from "../../../hooks/useAuth";

import type { AdminQuote } from "../../../types/quote";

type Props = {
    quotes: AdminQuote[];
    onSuccess: (quotes: AdminQuote[]) => void;
    onCancel: () => void;
};

type ReorderItemProps = {
    quote: AdminQuote;
    index: number;
    total: number;
    disabled: boolean;
    onMove: (index: number, direction: -1 | 1) => void;
};

// Individual draggable quote
const ReorderQuoteItem = ({
    quote,
    index,
    total,
    disabled,
    onMove,
}: ReorderItemProps) => {
    const controls = useDragControls();
    const reduceMotion = useReducedMotion();
    
    return (
        <Reorder.Item
            value={quote}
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
            className="group relative flex items-center gap-3 rounded-2xl border border-admin-border
                bg-admin-card px-3 py-4 sm:gap-4 sm:px-4"
        >
            {/* Drag handle */}
            <button
                type="button"
                disabled={disabled}
                tabIndex={-1}
                aria-label={`Drag quote ${index + 1}`}
                onPointerDown={(event) => {
                    if (!disabled) {
                        controls.start(event);
                    }
                }}
                className="flex h-10 w-7 shrink-0 cursor-grab
                    touch-none items-center justify-center
                    rounded-lg text-admin-muted/60
                    transition-colors duration-200
                    hover:bg-admin-sidebar hover:text-admin-primary
                    active:cursor-grabbing disabled:cursor-wait"
            >
                <GripVertical size={19} strokeWidth={1.7} />
            </button>

            {/* Position */}
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-admin-primary-light
                text-[13px] font-semibold tabular-nums text-admin-primary"
            >
                {String(index + 1).padStart(2, "0")}
            </div>

            {/* Quote */}
            <p className="min-w-0 flex-1 wrap-anywhere text-sm font-medium leading-6 text-admin-text">
                {quote.text}
            </p>

            {/* Move controls */}
            <div className="flex shrink-0 flex-col items-center gap-1 sm:flex-row sm:gap-1.5">
                <button
                    type="button"
                    disabled={disabled || index === 0}
                    onClick={() => onMove(index, -1)}
                    aria-label={`Move quote ${index + 1} up`}
                    title="Move up"
                    className="flex size-8 cursor-pointer items-center
                        justify-center rounded-lg border
                        border-admin-border text-admin-muted
                        transition-colors duration-200
                        enabled:hover:bg-admin-primary-light
                        enabled:hover:text-admin-primary
                        disabled:cursor-not-allowed disabled:opacity-30"
                >
                    <ArrowUp size={15} strokeWidth={1.8} />
                </button>

                <button
                    type="button"
                    disabled={disabled || index === total - 1}
                    onClick={() => onMove(index, 1)}
                    aria-label={`Move quote ${index + 1} down`}
                    title="Move down"
                    className="flex size-8 cursor-pointer items-center
                        justify-center rounded-lg border
                        border-admin-border text-admin-muted
                        transition-colors duration-200
                        enabled:hover:bg-admin-primary-light
                        enabled:hover:text-admin-primary
                        disabled:cursor-not-allowed disabled:opacity-30"
                >
                    <ArrowDown size={15} strokeWidth={1.8} />
                </button>
            </div>
        </Reorder.Item>
    );
};

export const ReorderQuotesDialog = ({
    quotes,
    onSuccess,
    onCancel,
}: Props) => {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const lock = useRef(false);
    
    const reduceMotion = useReducedMotion();

    const { canManageContent } = useAuth();
    
    const [originalQuotes] = useState(() => [...quotes]);
    const [orderedQuotes, setOrderedQuotes] = useState(() => [...quotes]);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const hasChanges = orderedQuotes.some(
        (quote, index) => quote.id !== originalQuotes[index]?.id
    );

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
    const handleReorder = (updatedQuotes: AdminQuote[]) => {
        if (lock.current)  return;

        setOrderedQuotes(updatedQuotes);
        setError(null);
    };

    // Move quote manually
    const handleMove = (
        index: number,
        direction: -1 | 1
    ) => {
        if (lock.current)  return;

        const targetIndex = index + direction;
        if (
            targetIndex < 0 ||
            targetIndex >= orderedQuotes.length
        ) {
            return;
        }

        setOrderedQuotes((previous) => {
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

        setOrderedQuotes([...originalQuotes]);
        setError(null);
    };

    // Save updated order
    const handleSave = async () => {
        if (!canManageContent || lock.current || !hasChanges)  return;
        lock.current = true;

        setIsSaving(true);
        setError(null);

        try {
            const updatedQuotes = await reorderAdminQuotes(
                orderedQuotes.map((quote) => quote.id),
                originalQuotes.map((quote) => quote.id)
            );

            onSuccess(updatedQuotes);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to update quote order."
            );
        } finally {
            lock.current = false;
            setIsSaving(false);
        }
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="reorder-quotes-title"
            aria-busy={isSaving}
            onCancel={(event) => {
                event.preventDefault();
                if (!lock.current)  onCancel();
            }}
            className="m-auto max-h-[92dvh] w-[calc(100%-2rem)]
                max-w-[640px] overflow-hidden rounded-3xl
                border border-admin-border bg-admin-card
                p-0 text-admin-text
                shadow-[0_24px_80px_-16px_rgba(35,47,50,0.25)]
                backdrop:bg-black/30 backdrop:backdrop-blur-[4px]"
        >
            <div className="flex max-h-[92dvh] flex-col">
                {/* Header */}
                <header className="flex shrink-0 items-start justify-between gap-4 border-b
                    border-admin-border px-5 py-6 sm:px-7"
                >
                    <div className="flex items-start gap-4">
                        <div className="hidden size-12 shrink-0 items-center justify-center rounded-2xl
                            bg-admin-primary-light text-admin-primary sm:flex"
                        >
                            <ArrowUpDown size={21} strokeWidth={1.7} />
                        </div>

                        <div>
                            <h2
                                id="reorder-quotes-title"
                                className="text-xl font-semibold tracking-tight"
                            >
                                Reorder Quotes
                            </h2>

                            <p className="mt-1.5 text-[13px] leading-5 text-admin-muted">
                                Arrange the sequence in which quotes appear on your homepage.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        disabled={isSaving}
                        onClick={onCancel}
                        aria-label="Close dialog"
                        className="flex size-9 shrink-0 cursor-pointer
                            items-center justify-center rounded-xl
                            text-admin-muted transition-colors
                            hover:bg-admin-sidebar hover:text-admin-text
                            disabled:opacity-40"
                    >
                        <X size={19} strokeWidth={1.7} />
                    </button>
                </header>

                {/* Collection header */}
                <div className="flex shrink-0 items-center justify-between gap-3 px-5 py-4 sm:px-7">
                    <p className="text-[13px] font-medium text-admin-muted">
                        {orderedQuotes.length} quotes
                    </p>

                    <button
                        type="button"
                        disabled={!hasChanges || isSaving}
                        onClick={handleReset}
                        className="inline-flex cursor-pointer
                            items-center gap-1.5 text-[13px]
                            font-medium text-admin-primary
                            transition-colors duration-200
                            enabled:hover:text-admin-primary-hover
                            disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <RotateCcw size={14} strokeWidth={1.8} />
                        Reset order
                    </button>
                </div>

                {/* Draggable collection */}
                <Reorder.Group
                    axis="y"
                    values={orderedQuotes}
                    onReorder={handleReorder}
                    layoutScroll
                    aria-label="Quote display order"
                    className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-5 pt-1 pb-6 sm:px-7"
                >
                    {orderedQuotes.map((quote, index) => (
                        <ReorderQuoteItem
                            key={quote.id}
                            quote={quote}
                            index={index}
                            total={orderedQuotes.length}
                            disabled={isSaving}
                            onMove={handleMove}
                        />
                    ))}
                </Reorder.Group>

                {/* Error */}
                {error && (
                    <div
                        role="alert"
                        className="mx-5 mb-4 flex shrink-0 items-start gap-2.5 rounded-xl border 
                            border-admin-danger/20 bg-admin-rose/50 px-4 py-3 text-sm text-admin-danger sm:mx-7"
                    >
                        <AlertCircle
                            size={17}
                            className="mt-0.5 shrink-0"
                        />
                        {error}
                    </div>
                )}

                {!canManageContent && (
                    <div className="mx-5 mb-4 rounded-xl bg-admin-peach/60
                        px-4 py-3 sm:mx-6"
                    >
                        <p className="text-xs leading-relaxed text-[#80532F]">
                            <span className="font-semibold">
                                Demo mode.
                            </span>{" "}
                            Try rearranging quotes. Changes will be discarded when you close this dialog.
                        </p>
                    </div>
                )}

                {/* Footer */}
                <footer className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t
                    border-admin-border bg-admin-bg/50 px-5 py-5 sm:px-7"
                >
                    <button
                        type="button"
                        disabled={isSaving}
                        onClick={onCancel}
                        className="h-11 cursor-pointer rounded-xl
                            border border-admin-border bg-admin-card
                            px-5 text-sm font-medium text-admin-text
                            transition-colors duration-200
                            hover:bg-admin-sidebar disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        disabled={!canManageContent || !hasChanges || isSaving}
                        onClick={handleSave}
                        title={
                            !canManageContent
                                ? "Saving the order is disabled in demo mode"
                                : undefined
                        }
                        className="inline-flex h-11 cursor-pointer items-center
                            justify-center gap-2 rounded-xl bg-admin-primary
                            px-5 text-sm font-medium text-white shadow-sm
                            transition-all duration-200
                            enabled:hover:bg-admin-primary-hover
                            motion-safe:enabled:active:scale-[0.98]
                            disabled:cursor-not-allowed disabled:opacity-50"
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
