import {
    useRef,
    useState,
} from "react";

import {
    AlertCircle,
    ArrowUpDown,
    Plus,
    Quote,
    RefreshCw,
    Search,
    SearchX,
    X,
} from "lucide-react";

import { QuoteList } from "../../components/admin/quotes/QuoteList";
import { QuoteForm } from "../../components/admin/quotes/QuoteForm";
import { DeleteQuoteDialog } from "../../components/admin/quotes/DeleteQuoteDialog";
import { ReorderQuotesDialog } from "../../components/admin/quotes/ReorderQuotesDialog";

import { useAuth } from "../../hooks/useAuth";
import { useAdminQuotes } from "../../hooks/useAdminQuotes";

import { notify } from "../../lib/toast";

import {
    MIN_QUOTES,
    type AdminQuote,
    type QuoteEditorState,
} from "../../types/quote";

// Loading skeleton
const QuoteListSkeleton = () => {
    return (
        <div
            role="status"
            aria-label="Loading quotes"
            className="divide-y divide-admin-border"
        >
            {Array.from({ length: 4 }, (_, index) => (
                <div
                    key={index}
                    className="flex items-center gap-5 px-5 py-6 motion-safe:animate-pulse sm:px-6"
                >
                    <div className="size-10 shrink-0 rounded-xl bg-admin-sidebar" />

                    <div className="flex-1 space-y-2">
                        <div className={`h-4 rounded-lg bg-admin-sidebar ${index % 2 === 0 ? "w-3/4" : "w-1/2"}`} />

                        <div className="h-3 w-20 rounded-lg bg-admin-sidebar" />
                    </div>

                    <div className="size-9 rounded-xl bg-admin-sidebar" />
                </div>
            ))}
        </div>
    );
};

export const Quotes = () => {
    const { canManageContent } = useAuth();

    const {
        quotes,
        setQuotes,
        filteredQuotes,
        search,
        setSearch,
        isLoading,
        error,
        refetch,
    } = useAdminQuotes();

    const searchRef = useRef<HTMLInputElement>(null);

    const [editor, setEditor] = useState<QuoteEditorState | null>(null);
    const [deleteQuote, setDeleteQuote] = useState<AdminQuote | null>(null);
    const [isReordering, setIsReordering] = useState(false);

    const initialLoading = isLoading && quotes.length === 0;

    // Handle successful creation and editing
    const handleSave = (updatedQuotes: AdminQuote[]) => {
        const isEditing = Boolean(editor?.quote);
        const initialSetup = quotes.length === 0;

        setQuotes(updatedQuotes);
        setEditor(null);

        if (!isEditing) {
            setSearch("");
        }

        notify.success(
            isEditing
                ? "Quote updated"
                : initialSetup
                    ? "Quotes created"
                    : "Quote added",
            isEditing
                ? "Your changes have been saved."
                : initialSetup
                    ? "Your first two quotes have been added."
                    : "The quote has been added to your sequence."
        );
    };

    // Handle successful deletion
    const handleDeleteSuccess = (updatedQuotes: AdminQuote[]) => {
        setQuotes(updatedQuotes);
        setDeleteQuote(null);

        notify.success(
            "Quote deleted",
            "The quote has been removed from your collection."
        );
    };

    // Handle successful reordering
    const handleReorderSuccess = (updatedQuotes: AdminQuote[]) => {
        setQuotes(updatedQuotes);
        setIsReordering(false);

        notify.success(
            "Quote order updated",
            "The new homepage sequence has been saved."
        );
    };

    return (
        <div className="@container px-4 py-4 sm:px-6 md:px-8">
            {/* Page header */}
            <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-admin-text sm:text-3xl">
                        Quotes
                    </h1>

                    <p className="mt-2 text-sm text-admin-muted">
                        Manage the animated quotes displayed on your homepage.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    {/* Refresh */}
                    <button
                        type="button"
                        onClick={refetch}
                        disabled={isLoading}
                        title="Refresh quotes"
                        aria-label="Refresh quotes"
                        className="flex size-11 cursor-pointer items-center
                            justify-center rounded-xl border border-admin-border
                            bg-admin-card text-admin-muted shadow-sm
                            transition-all duration-200
                            enabled:hover:border-admin-primary/30
                            enabled:hover:bg-admin-primary-light
                            enabled:hover:text-admin-primary
                            disabled:cursor-wait disabled:opacity-60"
                    >
                        <RefreshCw
                            size={18}
                            strokeWidth={1.7}
                            className={isLoading
                                ? "motion-safe:animate-spin"
                                : ""
                            }
                        />
                    </button>

                    {/* Reorder quotes */}
                    {quotes.length >= MIN_QUOTES && (
                        <button
                            type="button"
                            disabled={isLoading || Boolean(error)}
                            onClick={() => setIsReordering(true)}
                            className="inline-flex h-11 cursor-pointer
                                items-center justify-center gap-2
                                rounded-xl border border-admin-border
                                bg-admin-card px-4 text-sm font-medium
                                text-admin-text shadow-sm transition-all
                                duration-200 enabled:hover:bg-admin-sidebar
                                enabled:hover:border-admin-primary/30
                                enabled:hover:text-admin-primary
                                motion-safe:enabled:active:scale-[0.98]
                                disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <ArrowUpDown size={17} strokeWidth={1.7} />
                            Reorder
                        </button>
                    )}

                    {/* Add quote */}
                    <button
                        type="button"
                        disabled={isLoading || Boolean(error)}
                        onClick={() => setEditor({
                            quote: null,
                        })}
                        className="inline-flex h-11 cursor-pointer items-center
                            justify-center gap-2 rounded-xl bg-admin-primary
                            px-5 text-sm font-medium text-white shadow-sm
                            transition-all duration-200
                            enabled:hover:bg-admin-primary-hover
                            motion-safe:enabled:active:scale-[0.98]
                            disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Plus size={18} strokeWidth={1.8} />
                        {quotes.length === 0 ? "Add Quotes" : "Add Quote"}
                    </button>
                </div>
            </header>

            {/* Quote collection */}
            <section
                aria-label="Quote collection"
                aria-busy={isLoading}
                className="overflow-hidden rounded-2xl border border-admin-border bg-admin-card shadow-admin-card"
            >
                {/* Collection controls */}
                {!initialLoading && !error && quotes.length > 0 && (
                    <div className="flex flex-col gap-4 border-b
                        border-admin-border p-4 @xl:px-6 @xl:py-5
                        @[42rem]:flex-row @[42rem]:items-center
                        @[42rem]:justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-xl bg-admin-rose text-[#A15F58]">
                                <Quote size={19} strokeWidth={1.7} />
                            </div>

                            <div>
                                <h2 className="text-[15px] font-semibold tracking-tight text-admin-text">
                                    Quote collection
                                </h2>

                                <p className="mt-0.5 text-xs text-admin-muted">
                                    {quotes.length} quotes in rotation
                                </p>
                            </div>
                        </div>

                        {/* Search */}
                        <div className="relative w-full @[42rem]:max-w-72">
                            <Search
                                size={17}
                                strokeWidth={1.7}
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-admin-muted/70"
                            />

                            <input
                                ref={searchRef}
                                type="text"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search quotes..."
                                aria-label="Search quotes"
                                className="h-11 w-full rounded-xl border
                                    border-admin-border bg-admin-card
                                    pr-10 pl-10 text-sm text-admin-text
                                    outline-none transition-all duration-200
                                    placeholder:text-admin-muted/60
                                    focus:border-admin-primary/40
                                    focus:ring-3 focus:ring-admin-primary/10"
                            />

                            {search && (
                                <button
                                    type="button"
                                    aria-label="Clear search"
                                    onClick={() => {
                                        setSearch("");
                                        searchRef.current?.focus();
                                    }}
                                    className="absolute top-1/2 right-2.5
                                        flex size-7 -translate-y-1/2
                                        cursor-pointer items-center justify-center
                                        rounded-lg text-admin-muted transition-colors
                                        hover:bg-admin-sidebar hover:text-admin-text"
                                >
                                    <X size={15} strokeWidth={1.8} />
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {initialLoading ? (
                    <QuoteListSkeleton />
                ) : error ? (
                    /* Error state */
                    <div
                        role="alert"
                        className="flex min-h-96 flex-col items-center justify-center px-6 py-16 text-center"
                    >
                        <div className="flex size-16 items-center justify-center rounded-2xl bg-admin-rose
                            text-admin-danger"
                        >
                            <AlertCircle size={28} strokeWidth={1.6} />
                        </div>

                        <h2 className="mt-5 text-lg font-semibold tracking-tight text-admin-text">
                            Unable to load quotes
                        </h2>

                        <p className="mt-2 max-w-sm text-sm leading-6 text-admin-muted">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={refetch}
                            className="mt-6 inline-flex h-11 cursor-pointer
                                items-center gap-2 rounded-xl bg-admin-primary
                                px-5 text-sm font-medium text-white
                                transition-colors hover:bg-admin-primary-hover"
                        >
                            <RefreshCw size={16} />
                            Try Again
                        </button>
                    </div>
                ) : quotes.length === 0 ? (
                    /* Initial setup */
                    <div className="flex min-h-96 flex-col items-center justify-center px-6 py-16 text-center">
                        <div className="flex size-16 items-center justify-center rounded-2xl bg-admin-rose text-[#A15F58]">
                            <Quote size={28} strokeWidth={1.5} />
                        </div>

                        <h2 className="mt-5 text-xl font-semibold tracking-tight text-admin-text">
                            Create your first quotes
                        </h2>

                        <p className="mt-2 max-w-sm text-sm leading-6 text-admin-muted">
                            Add at least two quotes to start your homepage typewriter sequence.
                        </p>

                        <button
                            type="button"
                            onClick={() => setEditor({
                                quote: null,
                            })}
                            className="mt-6 inline-flex h-11 cursor-pointer
                                items-center justify-center gap-2 rounded-xl
                                bg-admin-primary px-5 text-sm font-medium
                                text-white shadow-sm transition-all duration-200
                                hover:bg-admin-primary-hover
                                motion-safe:active:scale-[0.98]"
                        >
                            <Plus size={17} strokeWidth={1.8} />
                            Create quotes
                        </button>
                    </div>
                ) : filteredQuotes.length === 0 ? (
                    /* No search results */
                    <div className="flex min-h-80 flex-col items-center justify-center px-6 py-16 text-center">
                        <div className="flex size-14 items-center justify-center rounded-2xl bg-admin-sidebar
                            text-admin-muted"
                        >
                            <SearchX size={25} strokeWidth={1.6} />
                        </div>

                        <h2 className="mt-5 text-lg font-semibold tracking-tight text-admin-text">
                            No matching quotes
                        </h2>

                        <p className="mt-2 text-sm text-admin-muted">
                            Try searching for a different phrase.
                        </p>

                        <button
                            type="button"
                            onClick={() => setSearch("")}
                            className="mt-5 cursor-pointer rounded-xl
                                border border-admin-border bg-admin-card
                                px-4 py-2.5 text-sm font-medium
                                text-admin-primary transition-colors
                                hover:bg-admin-primary-light"
                        >
                            Clear search
                        </button>
                    </div>
                ) : (
                    <>
                        <QuoteList
                            quotes={filteredQuotes}
                            totalQuotes={quotes.length}
                            disabled={isLoading}
                            onEdit={(quote) => setEditor({
                                quote,
                            })}
                            onDelete={(quote) => {
                                if (!canManageContent)  return;

                                setDeleteQuote(quote);
                            }}
                        />

                        {/* Collection footer */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-admin-border
                            px-4 py-4 @xl:px-6">
                            <p
                                aria-live="polite"
                                className="text-[13px] text-admin-muted"
                            >
                                Showing{" "}
                                <span className="font-medium text-admin-text">
                                    {filteredQuotes.length}
                                </span>
                                {" "}of{" "}
                                <span className="font-medium text-admin-text">
                                    {quotes.length}
                                </span>
                                {" "}quotes
                            </p>

                            <p className="text-xs text-admin-muted">
                                Minimum {MIN_QUOTES} quotes required
                            </p>
                        </div>
                    </>
                )}
            </section>

            {/* Quote editor */}
            {editor && (
                <QuoteForm
                    quote={editor.quote}
                    quotes={quotes}
                    onSave={handleSave}
                    onCancel={() => setEditor(null)}
                />
            )}

            {/* Delete confirmation */}
            {canManageContent && deleteQuote && (
                <DeleteQuoteDialog
                    quote={deleteQuote}
                    totalQuotes={quotes.length}
                    onSuccess={handleDeleteSuccess}
                    onCancel={() => setDeleteQuote(null)}
                />
            )}

            {/* Reorder quotes */}
            {isReordering && (
                <ReorderQuotesDialog
                    quotes={quotes}
                    onSuccess={handleReorderSuccess}
                    onCancel={() => setIsReordering(false)}
                />
            )}
        </div>
    );
};
