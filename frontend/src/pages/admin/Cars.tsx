import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

import { CarFilters, type CarFilterState } from "../../components/admin/cars/CarFilters";
import { CarTable } from "../../components/admin/cars/CarTable";
import { ourCarsData } from "../../data/ourCarsData";

const initialFilters: CarFilterState = {
    search: "",
    status: "all",
    media: "all",
};

export const Cars = () => {
    const reduceMotion = useReducedMotion();
    const [filters, setFilters] = useState(initialFilters);
    const [view, setView] = useState<"list" | "grid">("list");
    const cars = ourCarsData;

    const query = filters.search.trim().toLowerCase();
    const hasFilters = Boolean(query) || filters.status !== "all" || filters.media !== "all";

    const matches = cars.filter((car) => {
        const matchesText = car.name.toLowerCase().includes(query) ||
            car.text.toLowerCase().includes(query);
        const matchesMedia = filters.media === "all" ||
            Boolean(car.video) === (filters.media === "video");

        return matchesText && matchesMedia;
    });

    // Show the number of results each status button would return.
    const published = matches.filter((car) => car.isPublished).length;
    const visibleCars = matches
        .filter((car) => filters.status === "all" ||
            car.isPublished === (filters.status === "published"))
        .sort((a, b) => a.displayOrder - b.displayOrder);

    return (
        <div className="@container px-4 py-4 sm:px-6 md:px-8">
            <header className="mb-6">
                <h1 className="text-2xl font-semibold tracking-tight text-admin-text sm:text-3xl">
                    Hyper Sports Cars
                </h1>
                <p className="mt-2 text-sm text-admin-muted">
                    Review the models, media and display order for your homepage.
                </p>
            </header>

            <motion.section
                aria-label="Car collection"
                initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="rounded-2xl border border-admin-border bg-admin-card shadow-admin-card"
            >
                <CarFilters
                    filters={filters}
                    onChange={setFilters}
                    counts={{ all: matches.length, published, draft: matches.length - published }}
                    view={view}
                    onViewChange={setView}
                />

                <div className="flex min-h-12 items-center justify-between gap-2 border-b
                    border-admin-border px-4 text-xs text-admin-muted @xl:px-6">
                    <p role="status" aria-atomic="true" className="tabular-nums">
                        <span className="font-semibold text-admin-text">{visibleCars.length}</span>
                        {" of "}{cars.length} {cars.length === 1 ? "model" : "models"}
                    </p>
                    {hasFilters ? (
                        <button
                            type="button"
                            onClick={() => setFilters(initialFilters)}
                            className="min-h-10 cursor-pointer rounded font-medium text-admin-primary
                                underline-offset-4 hover:underline focus-visible:outline-2
                                focus-visible:outline-offset-2 focus-visible:outline-admin-primary"
                        >
                            Clear filters
                        </button>
                    ) : (
                        <span>Homepage order</span>
                    )}
                </div>

                <CarTable cars={visibleCars} view={view} hasFilters={hasFilters} />
            </motion.section>
        </div>
    );
};
