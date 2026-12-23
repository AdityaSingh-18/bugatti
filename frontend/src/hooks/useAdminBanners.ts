import {
    useCallback,
    useEffect,
    useState,
} from "react";

import { getAdminHero } from "../services/hero.service";
import { getAdminFeatures } from "../services/features.service";

const useBannerResource = <T,>(
    fetcher: (signal?: AbortSignal) => Promise<T>,
    initialValue: T
) => {
    const [data, setData] = useState<T>(initialValue);

    const [isLoading, setIsLoading] = useState(true);

    const [error, setError] = useState<string | null>(null);

    const [requestId, setRequestId] = useState(0);

    const refetch = useCallback(() => {
        setIsLoading(true);
        setError(null);
        setRequestId((prev) => prev + 1);
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        const loadData = async () => {
            try {
                const result = await fetcher(controller.signal);

                if (!controller.signal.aborted) {
                    setData(result);
                    setError(null);
                }
            } catch (error) {
                if (controller.signal.aborted) return;

                setError(
                    error instanceof Error
                        ? error.message
                        : "Unable to load banner content."
                );
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        };

        void loadData();

        return () => controller.abort();
    }, [fetcher, requestId]);

    return {
        data,
        setData,
        isLoading,
        error,
        refetch,
    };
};

export const useAdminBanners = () => {
    const hero = useBannerResource(
        getAdminHero,
        null
    );

    const features = useBannerResource(
        getAdminFeatures,
        []
    );

    const refreshAll = () => {
        hero.refetch();
        features.refetch();
    };

    return {
        hero,
        features,
        refreshAll,
        isRefreshing: hero.isLoading || features.isLoading,
    };
};
