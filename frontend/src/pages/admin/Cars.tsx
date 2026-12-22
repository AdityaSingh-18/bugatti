import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDownUp, Plus, RefreshCw } from "lucide-react";

import { CarFilters, type CarFilterState } from "../../components/admin/cars/CarFilters";
import { CarTable } from "../../components/admin/cars/CarTable";
import { CarForm } from "../../components/admin/cars/CarForm";
import { DeleteCarDialog } from "../../components/admin/cars/DeleteCarDialog";
import { ReorderCarsDialog } from "../../components/admin/cars/ReorderCarsDialog";

import { useCars } from "../../hooks/useCars";
import type { Car } from "../../types/car";

const initialFilters: CarFilterState = {
    search: "",
    status: "all",
    media: "all",
};

export const Cars = () => {
    const reduceMotion = useReducedMotion();

    const {
        cars,
        setCars,
        isLoading,
        error,
        refetch,
    } = useCars("admin");

    const [filters, setFilters] = useState(initialFilters);
    const [view, setView] = useState<"list" | "grid">("list");
    const [editor, setEditor] = useState<Car | "new" | null>(null);
    const [carToDelete, setCarToDelete] = useState<Car | null>(null);
    const [isReordering, setIsReordering] = useState(false);

    const localFiles = useRef(new Set<string>());

    useEffect(() => {
        const urls = localFiles.current;
        return () => {
            urls.forEach((url) => URL.revokeObjectURL(url));
            urls.clear();
        };
    }, []);

    useEffect(() => {
        if (editor)  return;
        const used = new Set(cars.flatMap(({ img, logo, video }) => [img, logo, video]));
        for (const url of localFiles.current) {
            if (!used.has(url)) {
                URL.revokeObjectURL(url);
                localFiles.current.delete(url);
            }
        }
    }, [cars, editor]);

    // Media Preview
    const previewFile = (file: File) => {
        const url = URL.createObjectURL(file);
        localFiles.current.add(url);
        return url;
    };

    // Create and Edit Car
    const saveCar = (car: Car) => {
        if (editor === "new") {
            setCars((prev) => [...prev, car]);

            setFilters(initialFilters);
        } else {
            setCars((prev) =>
                prev.map((item) =>
                    item.id === car.id ? car : item
                )
            );
        }
        setEditor(null);
    };

    // Publish and Unpublish Car
    const handleTogglePublish = (id: number) => {
        setCars((prev) =>
            prev.map((car) =>
                car.id === id
                    ? {
                        ...car,
                        isPublished: !car.isPublished,
                    }
                    : car
            )
        );
    };

    // Delete Car
    const handleDeleteCar = () => {
        if (!carToDelete)  return;

        setCars((prev) =>
            prev
                .filter((car) => car.id !== carToDelete.id)
                .sort((a, b) => a.displayOrder - b.displayOrder)
                .map((car, index) => ({
                    ...car,
                    displayOrder: index + 1,
                }))
        );

        setCarToDelete(null);
    };

    // Reorder Cars
    const handleSaveOrder = (updatedCars: Car[]) => {
        setCars(updatedCars);
        setIsReordering(false);
    };

    // Search and Filters
    const query = filters.search.trim().toLowerCase();
    const hasFilters = Boolean(query) || filters.status !== "all" || filters.media !== "all";

    const matches = cars.filter((car) => {
        const matchesText = car.name.toLowerCase().includes(query) ||
            car.text.toLowerCase().includes(query);
        const matchesMedia = filters.media === "all" ||
            Boolean(car.video) === (filters.media === "video");

        return matchesText && matchesMedia;
    });

    const published = matches.filter((car) => car.isPublished).length;
    const visibleCars = matches
        .filter((car) => filters.status === "all" ||
            car.isPublished === (filters.status === "published"))
        .sort((a, b) => a.displayOrder - b.displayOrder);

    const actionsDisabled = isLoading || Boolean(error);

    return (
        <div className="@container px-4 py-4 sm:px-6 md:px-8">
            <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-admin-text sm:text-3xl">
                        Hyper Sports Cars
                    </h1>
                    <p className="mt-2 text-sm text-admin-muted">
                        Review the models, media and display order for your homepage.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        onClick={() => setIsReordering(true)}
                        disabled={actionsDisabled || cars.length < 2}
                        className="inline-flex min-h-11 cursor-pointer
                            items-center justify-center gap-2 rounded-xl
                            border border-admin-border bg-admin-card
                            px-4 text-sm font-medium text-admin-text
                            shadow-sm transition-all duration-200
                            enabled:hover:border-admin-primary/30
                            enabled:hover:bg-admin-primary-light
                            enabled:hover:text-admin-primary
                            disabled:cursor-not-allowed disabled:opacity-40
                            focus-visible:outline-2
                            focus-visible:outline-offset-2
                            focus-visible:outline-admin-primary
                            motion-safe:enabled:active:scale-[0.98]"
                    >
                        <ArrowDownUp
                            size={17}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />
                        Reorder
                    </button>

                    <button
                        type="button"
                        onClick={() => setEditor("new")}
                        disabled={actionsDisabled}
                        className="inline-flex min-h-11 cursor-pointer
                            items-center justify-center gap-2 rounded-xl
                            bg-admin-primary px-4 text-sm font-medium
                            text-white shadow-sm transition-all duration-200
                            enabled:hover:bg-admin-primary-hover
                            disabled:cursor-not-allowed disabled:opacity-40
                            focus-visible:outline-2
                            focus-visible:outline-offset-2
                            focus-visible:outline-admin-primary
                            motion-safe:enabled:active:scale-[0.98]"
                    >
                        <Plus
                            size={18}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />
                        Add car
                    </button>

                </div>
            </header>

            {/* Car Collection */}
            <motion.section
                aria-label="Car collection"
                aria-busy={isLoading}
                initial={reduceMotion ? false : {
                    opacity: 0,
                    y: 6,
                }}
                animate={{
                    opacity: 1,
                    y: 0,
                }}
                transition={{
                    duration: 0.28,
                    ease: "easeOut",
                }}
                className="rounded-2xl border border-admin-border
                    bg-admin-card shadow-admin-card"
            >
                {isLoading ? (
                    <div
                        role="status"
                        aria-label="Loading cars"
                        className="p-5 sm:p-6"
                    >
                        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                            <div className="h-11 w-64 rounded-xl bg-admin-sidebar motion-safe:animate-pulse" />

                            <div className="h-11 w-48 rounded-xl bg-admin-sidebar motion-safe:animate-pulse" />
                        </div>

                        <div className="divide-y divide-admin-border">
                            {Array.from({ length: 6 }).map((_, index) => (
                                <div
                                    key={index}
                                    className="flex items-center gap-4 py-4 motion-safe:animate-pulse"
                                >
                                    <div className="h-16 w-24 shrink-0 rounded-xl bg-admin-sidebar" />

                                    <div className="flex-1 space-y-3">
                                        <div className="h-4 w-2/3 max-w-48 rounded-md bg-admin-sidebar" />
                                        <div className="h-3 w-full max-w-64 rounded-md bg-admin-sidebar" />
                                    </div>

                                    <div className="hidden h-7 w-24rounded-full bg-admin-sidebar sm:block" />
                                </div>
                            ))}
                        </div>
                    </div>
                ) : error ? (
                    <div
                        role="alert"
                        className="flex min-h-96 flex-col items-center justify-center px-6 py-16 text-center"
                    >
                        <div className="flex size-14 items-center justify-center rounded-2xl bg-admin-primary-light
                            text-admin-primary">
                            <RefreshCw size={24} strokeWidth={1.7} />
                        </div>

                        <h2 className="mt-5 text-lg font-semibold tracking-tight text-admin-text">
                            Unable to load cars
                        </h2>

                        <p className="mt-2 max-w-sm text-sm leading-relaxed text-admin-muted">
                            We couldn't retrieve your car collection. Please try again.
                        </p>

                        <button
                            type="button"
                            onClick={refetch}
                            className="mt-6 inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-admin-primary
                                px-5 text-sm font-medium text-white transition-colors duration-200
                                hover:bg-admin-primary-hover"
                        >
                            <RefreshCw size={16} strokeWidth={1.8} />
                            Try again
                        </button>
                    </div>
                ) : (
                    <>
                        <CarFilters
                            filters={filters}
                            onChange={setFilters}
                            counts={{
                                all: matches.length,
                                published,
                                draft: matches.length - published,
                            }}
                            view={view}
                            onViewChange={setView}
                        />

                        <div className="flex min-h-12 items-center justify-between gap-2 border-b border-admin-border
                            px-4 text-xs text-admin-muted @xl:px-6">
                            <p
                                role="status"
                                aria-atomic="true"
                                className="tabular-nums"
                            >
                                <span className="font-semibold text-admin-text">
                                    {visibleCars.length}
                                </span>
                                {" of "}
                                {cars.length}
                                {" "}
                                {cars.length === 1 ? "model" : "models"}
                            </p>

                            {hasFilters ? (
                                <button
                                    type="button"
                                    onClick={() => setFilters(initialFilters)}
                                    className="min-h-10 cursor-pointer rounded font-medium text-admin-primary
                                        underline-offset-4 hover:underline focus-visible:outline-2
                                        focus-visible:outline-admin-primary"
                                >
                                    Clear filters
                                </button>
                            ) : (
                                <span>Homepage order</span>
                            )}
                        </div>

                        <CarTable
                            cars={visibleCars}
                            view={view}
                            hasFilters={hasFilters}
                            onEdit={setEditor}
                            onDelete={setCarToDelete}
                            onTogglePublish={handleTogglePublish}
                        />
                    </>
                )}
            </motion.section>

            {/* Add and Edit Car */}
            {editor && (
                <CarForm
                    car={editor === "new" ? null : editor}
                    cars={cars}
                    previewFile={previewFile}
                    onCancel={() => setEditor(null)}
                    onSave={saveCar}
                />
            )}

            {/* Delete Confirmation */}
            {carToDelete && (
                <DeleteCarDialog
                    car={carToDelete}
                    onCancel={() => setCarToDelete(null)}
                    onConfirm={handleDeleteCar}
                />
            )}

            {/* Reorder Cars */}
            {isReordering && (
                <ReorderCarsDialog
                    cars={cars}
                    onCancel={() => setIsReordering(false)}
                    onSave={handleSaveOrder}
                />
            )}
        </div>
    );
};
