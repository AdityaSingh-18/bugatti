import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import { getAdminQuotes } from "../services/quotes.service";

import type { AdminQuote } from "../types/quote";

export const useAdminQuotes = () => {
    const [quotes, setQuotes] = useState<AdminQuote[]>([]);
    const [search, setSearch] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [requestId, setRequestId] = useState(0);

    // Refresh quotes
    const refetch = useCallback(() => {
        setIsLoading(true);
        setError(null);

        setRequestId((previous) => previous + 1);
    }, []);

    // Load quotes
    useEffect(() => {
        const controller = new AbortController();

        const loadQuotes = async () => {
            try {
                const data = await getAdminQuotes(
                    controller.signal
                );

                if (!controller.signal.aborted) {
                    setQuotes(data);
                    setError(null);
                }
            } catch (error) {
                if (controller.signal.aborted) return;

                setError(
                    error instanceof Error
                        ? error.message
                        : "Unable to load quotes."
                );
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        };

        void loadQuotes();

        return () => controller.abort();
    }, [requestId]);

    // Search quotes
    const filteredQuotes = useMemo(() => {
        const value = search.trim().toLowerCase();

        if (!value) return quotes;

        return quotes.filter(
            (quote) => quote.text.toLowerCase().includes(value)
        );
    }, [quotes, search]);

    return {
        quotes,
        setQuotes,
        filteredQuotes,
        search,
        setSearch,
        isLoading,
        error,
        refetch,
    };
};
