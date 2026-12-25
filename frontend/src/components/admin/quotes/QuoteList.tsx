import {
    Pencil,
    Trash2,
} from "lucide-react";

import {
    motion,
    useReducedMotion,
} from "framer-motion";

import { useAuth } from "../../../hooks/useAuth";

import {
    MAX_QUOTE_LENGTH,
    MIN_QUOTES,
    quoteLength,
    type AdminQuote,
} from "../../../types/quote";

type Props = {
    quotes: AdminQuote[];
    totalQuotes: number;
    disabled: boolean;
    onEdit: (quote: AdminQuote) => void;
    onDelete: (quote: AdminQuote) => void;
};

export const QuoteList = ({
    quotes,
    totalQuotes,
    disabled,
    onEdit,
    onDelete,
}: Props) => {
    const reduceMotion = useReducedMotion();

    const { canManageContent } = useAuth();

    const canDelete = canManageContent && totalQuotes > MIN_QUOTES;

    return (
        <div>
            {/* List heading */}
            <div className="hidden grid-cols-[64px_1fr_120px_80px] items-center gap-4 border-b border-admin-border
                bg-admin-bg/60 px-6 py-3.5 text-[11px] font-semibold tracking-[1px] text-admin-muted uppercase @[42rem]:grid"
            >
                <span>Order</span>
                <span>Quote</span>
                <span>Characters</span>
                <span className="text-right">Actions</span>
            </div>

            {/* Quotes */}
            <ol className="divide-y divide-admin-border">
                {quotes.map((quote, index) => (
                    <motion.li
                        key={quote.id}
                        initial={reduceMotion ? false : {
                            opacity: 0,
                            y: 6,
                        }}
                        animate={{
                            opacity: 1,
                            y: 0,
                        }}
                        transition={{
                            duration: 0.3,
                            delay: reduceMotion
                                ? 0
                                : Math.min(index, 6) * 0.04,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                        className="group grid grid-cols-[40px_1fr_auto] items-center gap-3 px-4 py-5
                            transition-colors duration-200 hover:bg-admin-bg/60
                            @[42rem]:grid-cols-[64px_1fr_120px_80px]
                            @[42rem]:gap-4 @[42rem]:px-6 @[42rem]:py-6"
                    >
                        {/* Display position */}
                        <div className="flex size-10 items-center justify-center rounded-xl bg-admin-sidebar
                            text-[13px] font-semibold tabular-nums text-admin-muted transition-colors duration-200
                            group-hover:bg-admin-primary-light group-hover:text-admin-primary"
                        >
                            {String(quote.displayOrder).padStart(2, "0")}
                        </div>

                        {/* Quote text */}
                        <div className="min-w-0">
                            <p className="wrap-anywhere text-sm font-medium leading-6 text-admin-text @[42rem]:text-[15px]">
                                {quote.text}
                            </p>

                            <p className="mt-1.5 text-xs tabular-nums text-admin-muted @[42rem]:hidden">
                                {quoteLength(quote.text)} / {MAX_QUOTE_LENGTH} characters
                            </p>
                        </div>

                        {/* Character count */}
                        <div className="hidden items-center gap-1 text-[13px] tabular-nums @[42rem]:flex">
                            <span className="font-medium text-admin-text">
                                {quoteLength(quote.text)}
                            </span>

                            <span className="text-admin-muted">
                                / {MAX_QUOTE_LENGTH}
                            </span>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-end gap-2">
                            {/* Edit quote */}
                            <button
                                type="button"
                                disabled={disabled}
                                onClick={() => onEdit(quote)}
                                aria-label={`Edit quote ${quote.displayOrder}`}
                                title="Edit quote"
                                className="flex size-9 cursor-pointer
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

                            {/* Delete quote */}
                            <button
                                type="button"
                                disabled={disabled || !canDelete}
                                onClick={() => onDelete(quote)}
                                aria-label={`Delete quote ${quote.displayOrder}`}
                                title={
                                    !canManageContent
                                        ? "Deleting quotes is disabled in demo mode"
                                        : canDelete
                                            ? "Delete quote"
                                            : `At least ${MIN_QUOTES} quotes are required`
                                }
                                className="flex size-9 cursor-pointer items-center
                                    justify-center rounded-lg border border-admin-border
                                    text-admin-muted transition-colors duration-200
                                    enabled:hover:border-admin-danger/20
                                    enabled:hover:bg-admin-rose
                                    enabled:hover:text-admin-danger
                                    disabled:cursor-not-allowed disabled:opacity-35
                                    focus-visible:outline-2 focus-visible:outline-offset-2
                                    focus-visible:outline-admin-danger"
                            >
                                <Trash2 size={16} strokeWidth={1.7} />
                            </button>
                        </div>
                    </motion.li>
                ))}
            </ol>
        </div>
    );
};
