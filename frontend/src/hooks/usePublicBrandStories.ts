import {
    useCallback,
    useEffect,
    useState,
} from "react";

import { getPublicBrandStories } from "../services/brandStories.service";

import type { BrandStory } from "../types/brandStory";

export const usePublicBrandStories = () => {
    const [stories, setStories] = useState<BrandStory[]>([]);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [requestId, setRequestId] = useState(0);

    // Retry loading Brand Stories
    const refetch = useCallback(() => {
        setIsLoading(true);
        setError(null);

        setRequestId((previous) => previous + 1);
    }, []);

    // Load published Brand Stories
    useEffect(() => {
        const controller = new AbortController();

        const loadStories = async () => {
            try {
                const data = await getPublicBrandStories(
                    controller.signal
                );

                if (!controller.signal.aborted) {
                    setStories(data);
                    setError(null);
                }
            } catch (error) {
                if (controller.signal.aborted) return;

                setError(
                    error instanceof Error
                        ? error.message
                        : "Unable to load Brand Stories."
                );
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        };

        void loadStories();

        return () => controller.abort();
    }, [requestId]);

    return {
        stories,
        isLoading,
        error,
        refetch,
    };
};
