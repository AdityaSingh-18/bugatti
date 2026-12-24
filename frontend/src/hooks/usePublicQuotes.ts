import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import { getPublicQuotes } from "../services/quotes.service";

import type { Quote } from "../types/quote";

export const usePublicQuotes = () => {
    const [quotes, setQuotes] = useState<Quote[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [requestId, setRequestId] = useState(0);

    // Retry loading quotes
    const refetch = useCallback(() => {
        setIsLoading(true);
        setError(null);

        setRequestId((previous) => previous + 1);
    }, []);

    // Fetch homepage quotes
    useEffect(() => {
        const controller = new AbortController();

        const loadQuotes = async () => {
            try {
                const data = await getPublicQuotes(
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

    // Prepare typewriter words
    const words = useMemo(
        () => quotes.map((quote) => quote.text),
        [quotes]
    );

    return {
        words,
        isLoading,
        error,
        refetch,
    };
};
