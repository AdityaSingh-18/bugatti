import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import { getAdminLivePosts } from "../services/livePosts.service";

import type {
    AdminLivePost,
    LivePostFilterState,
} from "../types/livePost";

const initialFilters: LivePostFilterState = {
    search: "",
    status: "all",
};

export const useAdminLivePosts = () => {
    const [posts, setPosts] = useState<AdminLivePost[]>([]);
    const [filters, setFilters] = useState<LivePostFilterState>(initialFilters);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [requestId, setRequestId] = useState(0);

    // Refresh Live Posts
    const refetch = useCallback(() => {
        setIsLoading(true);
        setError(null);

        setRequestId((previous) => previous + 1);
    }, []);

    // Fetch Live Posts
    useEffect(() => {
        const controller = new AbortController();

        const loadPosts = async () => {
            try {
                const data = await getAdminLivePosts(
                    controller.signal
                );

                if (!controller.signal.aborted) {
                    setPosts(data);
                    setError(null);
                }
            } catch (error) {
                if (controller.signal.aborted) return;

                setError(
                    error instanceof Error
                        ? error.message
                        : "Unable to load Live Posts."
                );
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        };

        void loadPosts();

        return () => controller.abort();
    }, [requestId]);

    // Calculate collection statistics
    const counts = useMemo(() => {
        const published = posts.filter(
            (post) => post.isPublished
        ).length;

        return {
            all: posts.length,
            published,
            draft: posts.length - published,
        };
    }, [posts]);

    // Search and filter posts
    const filteredPosts = useMemo(() => {
        const search = filters.search
            .trim()
            .toLowerCase();

        return posts.filter((post) => {
            const matchesSearch =
                !search ||
                post.imageAlt.toLowerCase().includes(search);

            const matchesStatus =
                filters.status === "all" ||
                (filters.status === "published" && post.isPublished) ||
                (filters.status === "draft" && !post.isPublished);

            return matchesSearch && matchesStatus;
        });
    }, [posts, filters]);

    // Reset filters
    const resetFilters = useCallback(() => {
        setFilters(initialFilters);
    }, []);

    return {
        posts,
        setPosts,
        filteredPosts,
        filters,
        setFilters,
        resetFilters,
        counts,
        isLoading,
        error,
        refetch,
    };
};
