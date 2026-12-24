import {
    useLayoutEffect,
    useRef,
    useState,
} from "react";

import {
    AlertCircle,
    LoaderCircle,
    Quote,
    Trash2,
    X,
} from "lucide-react";

import { useReducedMotion } from "framer-motion";

import { deleteAdminQuote } from "../../../services/quotes.service";

import {
    MIN_QUOTES,
    type AdminQuote,
} from "../../../types/quote";

type Props = {
    quote: AdminQuote;
    totalQuotes: number;
    onSuccess: (quotes: AdminQuote[]) => void;
    onCancel: () => void;
};

export const DeleteQuoteDialog = ({
    quote,
    totalQuotes,
    onSuccess,
    onCancel,
}: Props) => {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const cancelRef = useRef<HTMLButtonElement>(null);
    const lock = useRef(false);

    const reduceMotion = useReducedMotion();

    const [isDeleting, setIsDeleting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const canDelete = totalQuotes > MIN_QUOTES;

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

    // Delete selected quote
    const handleDelete = async () => {
        if (lock.current || !canDelete) return;

        lock.current = true;

        setIsDeleting(true);
        setError(null);

        try {
            const updatedQuotes = await deleteAdminQuote(
                quote.id
            );

            onSuccess(updatedQuotes);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to delete quote."
            );
        } finally {
            lock.current = false;

            setIsDeleting(false);
        }
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="delete-quote-title"
            aria-describedby="delete-quote-description"
            aria-busy={isDeleting}
            onCancel={(event) => {
                event.preventDefault();

                if (!lock.current) onCancel();
            }}
            className="m-auto w-[calc(100%-2rem)] max-w-[460px]
                max-h-[92dvh] overflow-y-auto rounded-3xl
                border border-admin-border bg-admin-card
                p-0 text-admin-text
                shadow-[0_24px_80px_-16px_rgba(35,47,50,0.25)]
                backdrop:bg-black/30 backdrop:backdrop-blur-[4px]"
        >
            <div className="p-6 sm:p-7">
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                    <div className="flex size-13 items-center justify-center rounded-2xl bg-admin-rose text-admin-danger">
                        <Trash2 size={23} strokeWidth={1.7} />
                    </div>

                    <button
                        type="button"
                        disabled={isDeleting}
                        onClick={onCancel}
                        aria-label="Close dialog"
                        className="flex size-9 cursor-pointer items-center
                            justify-center rounded-xl text-admin-muted
                            transition-colors duration-200
                            hover:bg-admin-sidebar hover:text-admin-text
                            disabled:opacity-40"
                    >
                        <X size={19} strokeWidth={1.7} />
                    </button>
                </div>

                {/* Information */}
                <h2
                    id="delete-quote-title"
                    className="mt-5 text-xl font-semibold tracking-tight"
                >
                    Delete quote?
                </h2>

                <p
                    id="delete-quote-description"
                    className="mt-2 text-sm leading-6 text-admin-muted"
                >
                    This quote will be permanently removed from the homepage rotation. This action cannot be undone.
                </p>

                {/* Selected quote */}
                <div className="mt-5 flex items-start gap-3.5 rounded-2xl border border-admin-border bg-admin-bg/70 p-4">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-admin-card
                        text-admin-primary shadow-sm"
                    >
                        <Quote size={18} strokeWidth={1.7} />
                    </div>

                    <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-[1.2px] text-admin-muted">
                            Quote {String(quote.displayOrder).padStart(2, "0")}
                        </p>

                        <p className="mt-1.5 wrap-anywhere text-sm font-medium leading-6 text-admin-text">
                            {quote.text}
                        </p>
                    </div>
                </div>

                {/* Error */}
                {(error || !canDelete) && (
                    <div
                        role="alert"
                        className="mt-4 flex items-start gap-2.5 rounded-xl border border-admin-danger/20
                            bg-admin-rose/50 px-4 py-3 text-sm text-admin-danger"
                    >
                        <AlertCircle
                            size={17}
                            className="mt-0.5 shrink-0"
                        />

                        {error || `At least ${MIN_QUOTES} quotes are required.`}
                    </div>
                )}
            </div>

            {/* Actions */}
            <footer className="flex items-center justify-end gap-3 border-t border-admin-border bg-admin-bg/50
                px-6 py-5 sm:px-7"
            >
                <button
                    ref={cancelRef}
                    type="button"
                    disabled={isDeleting}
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
                    disabled={isDeleting || !canDelete}
                    onClick={handleDelete}
                    className="inline-flex h-11 cursor-pointer items-center
                        justify-center gap-2 rounded-xl bg-[#B54B4B]
                        px-5 text-sm font-medium text-white shadow-sm
                        transition-all duration-200
                        enabled:hover:bg-[#A13E3E]
                        motion-safe:enabled:active:scale-[0.98]
                        disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isDeleting ? (
                        <LoaderCircle
                            size={17}
                            className="motion-safe:animate-spin"
                        />
                    ) : (
                        <Trash2 size={16} strokeWidth={1.8} />
                    )}
                    {isDeleting ? "Deleting..." : "Delete quote"}
                </button>
            </footer>
        </dialog>
    );
};
