import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    getAdminBrandStories,
} from "../services/brandStories.service";

import type {
    AdminBrandStory,
    BrandStoryFilterState,
} from "../types/brandStory";

const initialFilters: BrandStoryFilterState = {
    search: "",
    status: "all",
};

export const useAdminBrandStories = () => {
    const [stories, setStories] = useState<AdminBrandStory[]>([]);
    const [filters, setFilters] = useState<BrandStoryFilterState>(initialFilters);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [requestId, setRequestId] = useState(0);

    // Refresh Brand Stories
    const refetch = useCallback(() => {
        setIsLoading(true);
        setError(null);
        setRequestId((previous) => previous + 1);
    }, []);

    // Load Brand Stories
    useEffect(() => {
        const controller = new AbortController();

        const loadStories = async () => {
            try {
                const data = await getAdminBrandStories(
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

    // Calculate publication counts
    const counts = useMemo(() => {
        const published = stories.filter(
            (story) => story.isPublished
        ).length;

        return {
            all: stories.length,
            published,
            draft: stories.length - published,
        };
    }, [stories]);

    // Search and filter stories
    const filteredStories = useMemo(() => {
        const search = filters.search.trim().toLowerCase();

        return stories.filter((story) => {
            const matchesSearch =
                !search ||
                story.title.toLowerCase().includes(search) ||
                story.imageAlt.toLowerCase().includes(search);

            const matchesStatus =
                filters.status === "all" ||
                (filters.status === "published" && story.isPublished) ||
                (filters.status === "draft" && !story.isPublished);

            return matchesSearch && matchesStatus;
        });
    }, [stories, filters]);

    // Reset active filters
    const resetFilters = () => {
        setFilters(initialFilters);
    };

    return {
        stories,
        setStories,
        filteredStories,
        filters,
        setFilters,
        resetFilters,
        counts,
        isLoading,
        error,
        refetch,
    };
};
