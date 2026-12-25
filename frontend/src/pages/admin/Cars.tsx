import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDownUp, Plus, RefreshCw } from "lucide-react";

import { CarFilters, type CarFilterState } from "../../components/admin/cars/CarFilters";
import { CarTable } from "../../components/admin/cars/CarTable";
import { CarForm } from "../../components/admin/cars/CarForm";
import { DeleteCarDialog } from "../../components/admin/cars/DeleteCarDialog";
import { ReorderCarsDialog } from "../../components/admin/cars/ReorderCarsDialog";

import { useAuth } from "../../hooks/useAuth";
import { useCars } from "../../hooks/useCars";
import type { Car } from "../../types/car";

import { notify } from "../../lib/toast";

import {
    deleteCar,
    updateCarPublication,
    reorderCars,
} from "../../services/cars.service";

const initialFilters: CarFilterState = {
    search: "",
    status: "all",
    media: "all",
};

export const Cars = () => {
    const reduceMotion = useReducedMotion();

    const { canManageContent } = useAuth();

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
    const [isDeleting, setIsDeleting] = useState(false);
    const [isSavingOrder, setIsSavingOrder] = useState(false);
    const [publishingId, setPublishingId] = useState<number | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);

    const operationRef = useRef(false);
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

            notify.success(
                "Car added successfully",
                `${car.name} has been saved as a draft.`
            );
        } else {
            setCars((prev) =>
                prev.map((item) =>
                    item.id === car.id ? car : item
                )
            );

            notify.success(
                "Changes saved",
                `${car.name} has been updated successfully.`
            );
        }
        setEditor(null);
    };

    // Publish and unpublish car
    const handleTogglePublish = async (id: number) => {
        if (!canManageContent || operationRef.current)  return;

        const car = cars.find((item) => item.id === id);

        if (!car) return;

        operationRef.current = true;

        setPublishingId(id);
        setActionError(null);

        try {
            const updatedCar = await updateCarPublication(
                id,
                !car.isPublished
            );

            setCars((prev) =>
                prev.map((item) =>
                    item.id === updatedCar.id
                        ? updatedCar
                        : item
                )
            );

            if (updatedCar.isPublished) {
                notify.success(
                    "Car published",
                    `${updatedCar.name} is now visible on the homepage.`
                );
            } else {
                notify.info(
                    "Car unpublished",
                    `${updatedCar.name} has been moved to drafts.`
                );
            }
        } catch (error) {
            notify.error(
                "Unable to update publication status",
                error instanceof Error
                    ? error.message
                    : "Please try again."
            );
        } finally {
            operationRef.current = false;

            setPublishingId(null);
        }
    };

    // Delete car
    const handleDeleteCar = async () => {
        if (!canManageContent || !carToDelete || operationRef.current)  return;

        operationRef.current = true;

        setIsDeleting(true);
        setActionError(null);

        try {
            const deletedCar = await deleteCar(carToDelete.id);

            setCars((prev) =>
                prev
                    .filter((car) => car.id !== deletedCar.id)
                    .sort(
                        (a, b) =>
                            a.displayOrder - b.displayOrder ||
                            a.id - b.id
                    )
                    .map((car, index) => ({
                        ...car,
                        displayOrder: index + 1,
                    }))
            );

            notify.success(
                "Car deleted",
                `${carToDelete.name} has been removed from your collection.`
            );

            setCarToDelete(null);
        } catch (error) {
            setActionError(
                error instanceof Error
                    ? error.message
                    : "Unable to delete car."
            );
        } finally {
            operationRef.current = false;

            setIsDeleting(false);
        }
    };

    // Reorder cars
    const handleSaveOrder = async (updatedCars: Car[]) => {
        if (!canManageContent || operationRef.current)  return;

        operationRef.current = true;

        setIsSavingOrder(true);
        setActionError(null);

        try {
            const previousIds = [...cars]
                .sort(
                    (a, b) =>
                        a.displayOrder - b.displayOrder ||
                        a.id - b.id
                )
                .map((car) => car.id);

            const carIds = updatedCars.map((car) => car.id);

            const savedOrder = await reorderCars(
                carIds,
                previousIds
            );

            const positions = new Map(
                savedOrder.map((item) => [
                    item.id,
                    item.displayOrder,
                ])
            );

            setCars((prev) =>
                prev
                    .map((car) => ({
                        ...car,
                        displayOrder:
                            positions.get(car.id) ?? car.displayOrder,
                    }))
                    .sort(
                        (a, b) => a.displayOrder - b.displayOrder
                    )
            );

            setIsReordering(false);

            notify.success(
                "Display order updated",
                "Your car collection has been reordered successfully."
            );
        } catch (error) {
            setActionError(
                error instanceof Error
                    ? error.message
                    : "Unable to save car order."
            );
        } finally {
            operationRef.current = false;

            setIsSavingOrder(false);
        }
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

    const actionsDisabled =
        isLoading ||
        Boolean(error) ||
        isDeleting ||
        isSavingOrder ||
        publishingId !== null;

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
                        onClick={() => {
                            setActionError(null);
                            setIsReordering(true);
                        }}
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

                        <>
                            {publishingId !== null && (
                                <p
                                    role="status"
                                    className="px-5 py-3 text-xs font-medium text-admin-muted"
                                >
                                    Updating publication status…
                                </p>
                            )}

                            <div
                                inert={publishingId !== null}
                                aria-busy={publishingId !== null}
                            >
                                <CarTable
                                    cars={visibleCars}
                                    view={view}
                                    hasFilters={hasFilters}
                                    onEdit={(car) => {
                                        setActionError(null);
                                        setEditor(car);
                                    }}
                                    onDelete={(car) => {
                                        if (!canManageContent)  return;

                                        setActionError(null);
                                        setCarToDelete(car);
                                    }}
                                    onTogglePublish={handleTogglePublish}
                                />
                            </div>
                        </>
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
            {canManageContent && carToDelete && (
                <DeleteCarDialog
                    car={carToDelete}
                    isDeleting={isDeleting}
                    error={actionError}
                    onCancel={() => {
                        if (isDeleting) return;

                        setCarToDelete(null);
                        setActionError(null);
                    }}
                    onConfirm={handleDeleteCar}
                />
            )}

            {/* Reorder Cars */}
            {isReordering && (
                <ReorderCarsDialog
                    cars={cars}
                    isSaving={isSavingOrder}
                    error={actionError}
                    onCancel={() => {
                        if (isSavingOrder) return;

                        setIsReordering(false);
                        setActionError(null);
                    }}
                    onSave={handleSaveOrder}
                />
            )}
        </div>
    );
};
