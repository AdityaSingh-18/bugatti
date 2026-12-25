import {
    useLayoutEffect,
    useRef,
    useState,
    type FormEvent,
} from "react";

import {
    AlertCircle,
    Check,
    Info,
    LoaderCircle,
    Quote,
    X,
} from "lucide-react";

import { useReducedMotion } from "framer-motion";

import { QuotePreview } from "./QuotePreview";

import {
    createAdminQuotes,
    updateAdminQuote,
} from "../../../services/quotes.service";

import { useAuth } from "../../../hooks/useAuth";

import {
    MAX_QUOTE_LENGTH,
    MIN_QUOTES,
    normalizeQuote,
    quoteLength,
    type AdminQuote,
} from "../../../types/quote";

type Props = {
    quote: AdminQuote | null;
    quotes: AdminQuote[];
    onSave: (quotes: AdminQuote[]) => void;
    onCancel: () => void;
};

export const QuoteForm = ({
    quote,
    quotes,
    onSave,
    onCancel,
}: Props) => {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const lock = useRef(false);

    const reduceMotion = useReducedMotion();

    const { canManageContent } = useAuth();

    const isEditing = Boolean(quote);
    const isInitialSetup = !quote && quotes.length === 0;

    const [texts, setTexts] = useState<string[]>(() => {
        if (quote) return [quote.text];

        return isInitialSetup
            ? Array.from({ length: MIN_QUOTES }, () => "")
            : [""];
    });

    const [errors, setErrors] = useState<string[]>([]);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    // Open editor
    useLayoutEffect(() => {
        const dialog = dialogRef.current!;

        dialog.showModal();

        inputRef.current?.focus();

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

    // Update quote text
    const handleChange = (
        index: number,
        value: string
    ) => {
        setTexts((previous) =>
            previous.map(
                (text, position) =>
                    position === index ? value : text
            )
        );

        setErrors([]);
        setSubmitError(null);
    };

    // Validate quote text
    const validate = () => {
        const existing = new Set(
            quotes
                .filter((item) => item.id !== quote?.id)
                .map((item) => normalizeQuote(item.text).toLowerCase())
        );

        const nextErrors = texts.map((value) => {
            const text = normalizeQuote(value);
            if (!text) {
                return "Quote text is required.";
            }

            if (quoteLength(text) > MAX_QUOTE_LENGTH) {
                return `Quote cannot exceed ${MAX_QUOTE_LENGTH} characters.`;
            }

            const key = text.toLowerCase();
            if (existing.has(key)) {
                return "This quote already exists.";
            }

            existing.add(key);

            return "";
        });

        setErrors(nextErrors);

        return !nextErrors.some(Boolean);
    };

    // Save quotes
    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (!canManageContent || lock.current)  return;
        setSubmitError(null);

        if (!validate())  return;

        lock.current = true;
        setIsSaving(true);

        try {
            if (quote) {
                const updated = await updateAdminQuote(
                    quote.id,
                    texts[0]
                );

                onSave(
                    quotes.map(
                        (item) => item.id === updated.id
                            ? updated
                            : item
                    )
                );
            } else {
                const updated = await createAdminQuotes(texts);

                onSave(updated);
            }
        } catch (error) {
            setSubmitError(
                error instanceof Error
                    ? error.message
                    : "Unable to save quotes."
            );
        } finally {
            lock.current = false;

            setIsSaving(false);
        }
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="quote-form-title"
            aria-busy={isSaving}
            onCancel={(event) => {
                event.preventDefault();
                if (!lock.current)  onCancel();
            }}
            className="m-auto max-h-[92dvh] w-[calc(100%-2rem)]
                max-w-5xl overflow-hidden rounded-3xl border
                border-admin-border bg-admin-card p-0 text-admin-text
                shadow-[0_24px_80px_-16px_rgba(35,47,50,0.25)]
                backdrop:bg-black/30 backdrop:backdrop-blur-[4px]"
        >
            <form
                onSubmit={handleSubmit}
                noValidate
                className="flex max-h-[92dvh] flex-col"
            >
                {/* Header */}
                <header className="flex shrink-0 items-center justify-between
                    gap-4 border-b border-admin-border px-5 py-5 sm:px-7">
                    <div className="flex items-center gap-4">
                        <div className="hidden size-12 shrink-0 items-center justify-center rounded-2xl 
                            bg-admin-rose text-[#A15F58] sm:flex"
                        >
                            <Quote size={22} strokeWidth={1.7} />
                        </div>

                        <div>
                            <h2
                                id="quote-form-title"
                                className="text-xl font-semibold tracking-tight"
                            >
                                {isEditing
                                    ? "Edit Quote"
                                    : isInitialSetup
                                        ? "Create your first quotes"
                                        : "Add Quote"}
                            </h2>

                            <p className="mt-1 text-[13px] text-admin-muted">
                                {isInitialSetup
                                    ? "Add two quotes to start your homepage sequence."
                                    : "Manage the text displayed in your homepage animation."}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        disabled={isSaving}
                        onClick={onCancel}
                        aria-label="Close editor"
                        className="flex size-10 shrink-0 cursor-pointer
                            items-center justify-center rounded-xl
                            text-admin-muted transition-colors
                            hover:bg-admin-sidebar hover:text-admin-text
                            disabled:opacity-40"
                    >
                        <X size={20} strokeWidth={1.7} />
                    </button>
                </header>

                {/* Editor */}
                <div className="min-h-0 flex-1 overflow-y-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2">
                        {/* Form fields */}
                        <fieldset
                            disabled={isSaving}
                            className="min-w-0 space-y-6 p-5 sm:p-7"
                        >
                            {texts.map((text, index) => {
                                const length = quoteLength(text);
                                const exceedsLimit = length > MAX_QUOTE_LENGTH;

                                return (
                                    <div key={index}>
                                        <div className="mb-2.5 flex items-center justify-between gap-3">
                                            <label
                                                htmlFor={`quote-${index}`}
                                                className="text-[13px] font-medium text-admin-text"
                                            >
                                                {isInitialSetup
                                                    ? `Quote ${index + 1}`
                                                    : "Quote text"}
                                            </label>

                                            <span
                                                className={`text-xs font-medium tabular-nums
                                                    ${exceedsLimit
                                                        ? "text-admin-danger"
                                                        : "text-admin-muted"
                                                    }`}
                                            >
                                                {length} / {MAX_QUOTE_LENGTH}
                                            </span>
                                        </div>

                                        <input
                                            ref={index === 0 ? inputRef : undefined}
                                            id={`quote-${index}`}
                                            type="text"
                                            required
                                            value={text}
                                            onChange={(event) => handleChange(
                                                index,
                                                event.target.value
                                            )}
                                            placeholder="Enter your quote"
                                            aria-invalid={
                                                Boolean(errors[index]) || exceedsLimit
                                            }
                                            aria-describedby={
                                                errors[index] || exceedsLimit
                                                    ? `quote-error-${index}`
                                                    : undefined
                                            }
                                            className={`h-12 w-full rounded-xl border
                                                bg-admin-card px-4 text-sm
                                                text-admin-text outline-none
                                                transition-all duration-200
                                                placeholder:text-admin-muted/60
                                                disabled:opacity-60
                                                ${errors[index] || exceedsLimit
                                                    ? "border-admin-danger/60 focus:ring-3 focus:ring-admin-danger/10"
                                                    : "border-admin-border focus:border-admin-primary/50 focus:ring-3 focus:ring-admin-primary/10"
                                                }`}
                                        />

                                        {(errors[index] || exceedsLimit) && (
                                            <p
                                                id={`quote-error-${index}`}
                                                role="alert"
                                                className="mt-2 text-xs text-admin-danger"
                                            >
                                                {errors[index] || `Maximum ${MAX_QUOTE_LENGTH} characters allowed.`}
                                            </p>
                                        )}
                                    </div>
                                );
                            })}

                            {/* Information */}
                            <div className="flex items-start gap-3 rounded-2xl border border-admin-primary/10
                                bg-admin-primary-light/50 p-4">
                                <Info
                                    size={17}
                                    strokeWidth={1.7}
                                    className="mt-0.5 shrink-0 text-admin-primary"
                                />

                                <div>
                                    <p className="text-[13px] font-medium text-admin-primary">
                                        Homepage visibility
                                    </p>

                                    <p className="mt-1.5 text-xs leading-5 text-admin-muted">
                                        Saved quotes are included in the homepage sequence automatically. 
                                        Each quote can contain up to 60 characters.
                                    </p>
                                </div>
                            </div>
                        </fieldset>

                        {/* Live preview */}
                        <div className="min-w-0 border-t border-admin-border
                            bg-admin-bg/70 p-5 sm:p-7 lg:border-t-0 lg:border-l">
                            <QuotePreview texts={texts} />
                        </div>
                    </div>
                </div>

                {/* Submission error */}
                {submitError && (
                    <div
                        role="alert"
                        className="mx-5 mb-4 flex items-start gap-2.5
                            rounded-xl border border-admin-danger/20
                            bg-admin-rose/50 px-4 py-3 text-sm
                            text-admin-danger sm:mx-7"
                    >
                        <AlertCircle size={17} className="mt-0.5 shrink-0" />
                        {submitError}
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
                            You can edit and preview quotes, but changes cannot be saved.
                        </p>
                    </div>
                )}

                {/* Footer */}
                <footer className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t 
                    border-admin-border bg-admin-card px-5 py-4 sm:px-7">
                    <button
                        type="button"
                        disabled={isSaving}
                        onClick={onCancel}
                        className="h-11 cursor-pointer rounded-xl
                            border border-admin-border px-5 text-sm
                            font-medium text-admin-text transition-colors
                            hover:bg-admin-sidebar disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={
                            !canManageContent ||
                            isSaving ||
                            texts.some(
                                (text) => quoteLength(text) > MAX_QUOTE_LENGTH
                            )
                        }
                        title={
                            !canManageContent
                                ? "Saving is disabled in demo mode"
                                : undefined
                        }
                        className="inline-flex h-11 cursor-pointer items-center
                            justify-center gap-2 rounded-xl bg-admin-primary
                            px-5 text-sm font-medium text-white shadow-sm
                            transition-all duration-200
                            enabled:hover:bg-admin-primary-hover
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

                        {isSaving
                            ? "Saving..."
                            : isEditing
                                ? "Save changes"
                                : isInitialSetup
                                    ? "Create quotes"
                                    : "Add quote"}
                    </button>
                </footer>
            </form>
        </dialog>
    );
};
