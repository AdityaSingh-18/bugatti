import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDownUp, Plus } from "lucide-react";

import { CarFilters, type CarFilterState } from "../../components/admin/cars/CarFilters";
import { CarTable } from "../../components/admin/cars/CarTable";
import { CarForm } from "../../components/admin/cars/CarForm";
import { DeleteCarDialog } from "../../components/admin/cars/DeleteCarDialog";
import { ReorderCarsDialog } from "../../components/admin/cars/ReorderCarsDialog";

import type { Car } from "../../types/car";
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
    const [cars, setCars] = useState<Car[]>(ourCarsData);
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
        if (editor) return;
        const used = new Set(cars.flatMap(({ img, logo, video }) => [img, logo, video]));
        for (const url of localFiles.current) {
            if (!used.has(url)) {
                URL.revokeObjectURL(url);
                localFiles.current.delete(url);
            }
        }
    }, [cars, editor]);

    const previewFile = (file: File) => {
        const url = URL.createObjectURL(file);
        localFiles.current.add(url);
        return url;
    };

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

    const handleSaveOrder = (updatedCars: Car[]) => {
        setCars(updatedCars);
        setIsReordering(false);
    };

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
                        disabled={cars.length < 2}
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
                        className="inline-flex min-h-11 cursor-pointer
                            items-center justify-center gap-2 rounded-xl
                            bg-admin-primary px-4 text-sm font-medium
                            text-white shadow-sm transition-all duration-200
                            hover:bg-admin-primary-hover
                            focus-visible:outline-2
                            focus-visible:outline-offset-2
                            focus-visible:outline-admin-primary
                            motion-safe:active:scale-[0.98]"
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

                <CarTable
                    cars={visibleCars}
                    view={view}
                    hasFilters={hasFilters}
                    onEdit={setEditor}
                    onDelete={setCarToDelete}
                    onTogglePublish={handleTogglePublish}
                />
            </motion.section>

            {editor && (
                <CarForm
                    car={editor === "new" ? null : editor}
                    cars={cars}
                    previewFile={previewFile}
                    onCancel={() => setEditor(null)}
                    onSave={saveCar}
                />
            )}

            {carToDelete && (
                <DeleteCarDialog
                    car={carToDelete}
                    onCancel={() => setCarToDelete(null)}
                    onConfirm={handleDeleteCar}
                />
            )}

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
