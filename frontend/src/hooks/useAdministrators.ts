import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import { getAdministrators } from "../services/administrators.service";

import type {
    Administrator,
    AdministratorFilter,
} from "../types/administrator";

export const useAdministrators = () => {
    const [administrators, setAdministrators] = useState<Administrator[]>([]);

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<AdministratorFilter>("all");

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [requestId, setRequestId] = useState(0);

    // Reload administrators
    const refetch = useCallback(() => {
        setIsLoading(true);
        setError(null);
        setRequestId((previous) => previous + 1);
    }, []);

    // Fetch administrators
    useEffect(() => {
        const controller = new AbortController();

        const loadAdministrators = async () => {
            try {
                const data = await getAdministrators(
                    controller.signal
                );

                if (!controller.signal.aborted) {
                    setAdministrators(data);
                    setError(null);
                }
            } catch (error) {
                if (controller.signal.aborted) return;

                setError(
                    error instanceof Error
                        ? error.message
                        : "Unable to load administrators."
                );
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        };

        void loadAdministrators();

        return () => controller.abort();
    }, [requestId]);

    // Account statistics
    const counts = useMemo(() => {
        const active = administrators.filter(
            (administrator) => administrator.isActive
        ).length;

        return {
            all: administrators.length,
            active,
            suspended: administrators.length - active,
        };
    }, [administrators]);

    // Search and filter administrators
    const filteredAdministrators = useMemo(() => {
        const query = search.trim().toLowerCase();

        return administrators.filter((administrator) => {
            const matchesSearch =
                administrator.name.toLowerCase().includes(query) ||
                administrator.email.toLowerCase().includes(query);

            const matchesFilter =
                filter === "all" ||
                (filter === "active" && administrator.isActive) ||
                (filter === "suspended" && !administrator.isActive);

            return matchesSearch && matchesFilter;
        });
    }, [administrators, search, filter]);

    // Add newly created administrator
    const addAdministrator = useCallback((
        administrator: Administrator
    ) => {
        setAdministrators((previous) => [
            administrator,
            ...previous.filter(
                (item) => item.id !== administrator.id
            ),
        ]);
    }, []);

    // Update existing administrator
    const replaceAdministrator = useCallback((
        administrator: Administrator
    ) => {
        setAdministrators((previous) =>
            previous.map((item) =>
                item.id === administrator.id
                    ? administrator
                    : item
            )
        );
    }, []);

    // Remove deleted administrator
    const removeAdministrator = useCallback((
        id: string
    ) => {
        setAdministrators((previous) =>
            previous.filter((item) => item.id !== id)
        );
    }, []);

    // Reset search and filters
    const resetFilters = useCallback(() => {
        setSearch("");
        setFilter("all");
    }, []);

    return {
        administrators,
        filteredAdministrators,
        counts,

        search,
        setSearch,

        filter,
        setFilter,

        isLoading,
        error,
        refetch,

        addAdministrator,
        replaceAdministrator,
        removeAdministrator,
        resetFilters,
    };
};
