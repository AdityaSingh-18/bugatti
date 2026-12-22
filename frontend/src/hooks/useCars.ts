import {
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    getAdminCars,
    getPublicCars,
} from "../services/cars.service";

import type { Car } from "../types/car";

type CarScope = "public" | "admin";

export const useCars = (scope: CarScope) => {
    const [cars, setCars] = useState<Car[]>([]);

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

        const fetchCars = async () => {
            try {
                const data = scope === "admin"
                    ? await getAdminCars(controller.signal)
                    : await getPublicCars(controller.signal);

                if (!controller.signal.aborted) {
                    setCars(data);
                    setError(null);
                }
            } catch (error) {
                if (controller.signal.aborted) return;

                setError(
                    error instanceof Error
                        ? error.message
                        : "Failed to load cars."
                );
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        };

        void fetchCars();

        return () => {
            controller.abort();
        };
    }, [scope, requestId]);

    return {
        cars,
        setCars,
        isLoading,
        error,
        refetch,
    };
};
