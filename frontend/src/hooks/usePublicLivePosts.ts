import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import { getPublicLivePosts } from "../services/livePosts.service";

import type { LivePost } from "../types/livePost";

export const usePublicLivePosts = () => {
    const [posts, setPosts] = useState<LivePost[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);

    const [hasMore, setHasMore] = useState(false);
    const [nextOffset, setNextOffset] = useState<number | null>(null);

    const [error, setError] = useState<string | null>(null);
    const [request, setRequest] = useState({
        offset: 0,
        id: 0,
    });

    const lock = useRef(true);

    // Fetch published Live Posts
    useEffect(() => {
        const controller = new AbortController();

        lock.current = true;

        const loadPosts = async () => {
            try {
                const response = await getPublicLivePosts(
                    request.offset,
                    controller.signal
                );

                if (controller.signal.aborted) return;

                setPosts((previous) => {
                    if (request.offset === 0) {
                        return response.posts;
                    }

                    const existingIds = new Set(
                        previous.map((post) => post.id)
                    );

                    const newPosts = response.posts.filter(
                        (post) => !existingIds.has(post.id)
                    );

                    return [
                        ...previous,
                        ...newPosts,
                    ];
                });

                setHasMore(response.hasMore);
                setNextOffset(response.nextOffset);
                setError(null);
            } catch (error) {
                if (controller.signal.aborted) return;

                setError(
                    error instanceof Error
                        ? error.message
                        : "Unable to load Live Posts."
                );
            } finally {
                if (!controller.signal.aborted) {
                    lock.current = false;

                    setIsLoading(false);
                    setIsLoadingMore(false);
                }
            }
        };

        void loadPosts();

        return () => controller.abort();
    }, [request]);

    // Load next collection of posts
    const loadMore = useCallback(() => {
        if (
            lock.current ||
            !hasMore ||
            nextOffset === null
        ) {
            return;
        }

        lock.current = true;

        setIsLoadingMore(true);
        setError(null);

        setRequest((previous) => ({
            offset: nextOffset,
            id: previous.id + 1,
        }));
    }, [hasMore, nextOffset]);

    // Retry failed request
    const retry = useCallback(() => {
        if (lock.current)  return;

        lock.current = true;
        setError(null);

        if (request.offset === 0) {
            setIsLoading(true);
        } else {
            setIsLoadingMore(true);
        }

        setRequest((previous) => ({
            ...previous,
            id: previous.id + 1,
        }));
    }, [request.offset]);

    return {
        posts,
        isLoading,
        isLoadingMore,
        hasMore,
        error,
        loadMore,
        retry,
    };
};
