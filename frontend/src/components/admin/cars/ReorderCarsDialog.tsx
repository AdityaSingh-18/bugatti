import { useLayoutEffect, useRef, useState } from "react";

import {
    motion,
    Reorder,
    useDragControls,
    useReducedMotion,
} from "framer-motion";

import {
    ArrowDown,
    ArrowUp,
    ArrowDownUp,
    Check,
    GripVertical,
    LoaderCircle,
    X,
} from "lucide-react";

import { DemoNotice } from "../auth/DemoNotice";

import { useAuth } from "../../../hooks/useAuth";
import type { Car } from "../../../types/car";

type Props = {
    cars: Car[];
    isSaving: boolean;
    error: string | null;
    onCancel: () => void;
    onSave: (cars: Car[]) => void;
};

type ReorderCarItemProps = {
    car: Car;
    index: number;
    total: number;
    onMove: (index: number, direction: -1 | 1) => void;
};

const ReorderCarItem = ({
    car,
    index,
    total,
    onMove,
}: ReorderCarItemProps) => {
    const dragControls = useDragControls();
    const reduceMotion = useReducedMotion();

    const isFirst = index === 0;
    const isLast = index === total - 1;

    return (
        <Reorder.Item
            value={car}
            dragListener={false}
            dragControls={dragControls}
            dragMomentum={false}
            layout="position"
            whileDrag={{
                scale: reduceMotion ? 1 : 1.015,
                boxShadow: "0 12px 30px rgba(35, 47, 50, 0.12)",
                zIndex: 10,
            }}
            transition={{
                layout: reduceMotion
                    ? { duration: 0 }
                    : {
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                    },
            }}
            className="group relative flex items-center gap-2 rounded-2xl
                border border-admin-border bg-admin-card p-3
                hover:border-admin-primary/25 sm:gap-4 sm:p-3.5"
        >
            <div
                onPointerDown={(event) => dragControls.start(event)}
                title="Drag to reorder"
                aria-hidden="true"
                className="flex h-10 w-6 shrink-0 touch-none cursor-grab items-center justify-center rounded-lg
                    text-admin-muted/60 transition-colors duration-200 hover:bg-admin-sidebar hover:text-admin-primary
                    active:cursor-grabbing"
            >
                <GripVertical
                    size={19}
                    strokeWidth={1.8}
                />
            </div>

            <span className="hidden w-6 shrink-0 text-center text-xs font-medium tabular-nums text-admin-muted sm:block">
                {String(index + 1).padStart(2, "0")}
            </span>

            <div className="h-12 w-16 shrink-0 overflow-hidden rounded-xl bg-admin-sidebar sm:h-14 sm:w-20">
                <img
                    src={car.img}
                    alt={car.imgAlt}
                    draggable={false}
                    className="size-full select-none object-cover object-center"
                />
            </div>

            <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-semibold tracking-tight text-admin-text">
                    {car.name}
                </h3>

                <div className="mt-1.5 flex items-center gap-1.5">
                    <span
                        className={`size-1.5 shrink-0 rounded-full
                            ${car.isPublished
                                ? "bg-admin-success"
                                : "bg-admin-warning"
                            }`}
                    />

                    <span className="text-xs text-admin-muted">
                        {car.isPublished ? "Published" : "Draft"}
                    </span>

                    <span className="text-xs text-admin-muted/70 sm:hidden">
                        · {String(index + 1).padStart(2, "0")}
                    </span>

                </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
                <button
                    type="button"
                    disabled={isFirst}
                    onClick={() => onMove(index, -1)}
                    aria-label={`Move ${car.name} up`}
                    title="Move up"
                    className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-admin-muted
                        transition-colors duration-200 enabled:hover:bg-admin-primary-light
                        enabled:hover:text-admin-primary disabled:cursor-not-allowed disabled:opacity-25
                        focus-visible:outline-2 focus-visible:outline-admin-primary sm:size-9"
                >
                    <ArrowUp
                        size={17}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                </button>

                <button
                    type="button"
                    disabled={isLast}
                    onClick={() => onMove(index, 1)}
                    aria-label={`Move ${car.name} down`}
                    title="Move down"
                    className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-admin-muted
                        transition-colors duration-200 enabled:hover:bg-admin-primary-light
                        enabled:hover:text-admin-primary disabled:cursor-not-allowed disabled:opacity-25
                        focus-visible:outline-2 focus-visible:outline-admin-primary sm:size-9"
                >
                    <ArrowDown
                        size={17}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                </button>
            </div>
        </Reorder.Item>
    );
};

export const ReorderCarsDialog = ({
    cars,
    isSaving,
    error,
    onCancel,
    onSave,
}: Props) => {
    const { canManageContent } = useAuth();

    const dialogRef = useRef<HTMLDialogElement>(null);
    const cancelRef = useRef<HTMLButtonElement>(null);

    const reduceMotion = useReducedMotion();

    const [orderedCars, setOrderedCars] = useState<Car[]>(() =>
        [...cars].sort((a, b) => a.displayOrder - b.displayOrder)
    );

    const [announcement, setAnnouncement] = useState("");

    const originalOrder = [...cars].sort(
        (a, b) => a.displayOrder - b.displayOrder
    );

    const hasChanges = orderedCars.some(
        (car, index) => car.id !== originalOrder[index]?.id
    );

    useLayoutEffect(() => {
        const dialog = dialogRef.current!;

        dialog.showModal();
        cancelRef.current?.focus();

        return () => dialog.close();
    }, []);

    const handleMove = (index: number, direction: -1 | 1) => {
        const targetIndex = index + direction;

        if (targetIndex < 0 || targetIndex >= orderedCars.length) {
            return;
        }

        const updatedCars = [...orderedCars];

        const [movedCar] = updatedCars.splice(index, 1);
        updatedCars.splice(targetIndex, 0, movedCar);

        setOrderedCars(updatedCars);

        setAnnouncement(`${movedCar.name} moved to position ${targetIndex + 1}`);
    };

    const handleReset = () => {
        setOrderedCars(originalOrder);
        setAnnouncement("Original order restored.");
    };

    const handleSave = () => {
        if (!canManageContent || !hasChanges || isSaving)  return;

        const updatedCars = orderedCars.map((car, index) => ({
            ...car,
            displayOrder: index + 1,
        }));

        onSave(updatedCars);
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="reorder-cars-title"
            aria-describedby="reorder-cars-description"
            aria-busy={isSaving}
            onCancel={(event) => {
                event.preventDefault();

                if (!isSaving) {
                    onCancel();
                }
            }}
            className="m-auto w-[calc(100%-2rem)] max-w-[640px] max-h-[90dvh] overflow-hidden rounded-3xl
                border-0 bg-transparent p-0 text-admin-text shadow-[0_24px_80px_-16px_rgba(35,47,50,0.25)]
                backdrop:bg-admin-text/30 backdrop:backdrop-blur-[5px]"
        >
            <motion.div
                initial={reduceMotion ? false : {
                    opacity: 0,
                    scale: 0.97,
                    y: 14,
                }}
                animate={{
                    opacity: 1,
                    scale: 1,
                    y: 0,
                }}
                transition={{
                    duration: 0.3,
                    ease: [0.22, 1, 0.36, 1],
                }}
                className="flex max-h-[90dvh] flex-col overflow-hidden rounded-3xl border border-admin-border bg-admin-card"
            >
                <div className="shrink-0 border-b border-admin-border px-5 py-5 sm:px-7 sm:py-6">
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl
                                bg-admin-primary-light text-admin-primary">
                                <ArrowDownUp
                                    size={20}
                                    strokeWidth={1.8}
                                    aria-hidden="true"
                                />
                            </div>

                            <div>
                                <h2
                                    id="reorder-cars-title"
                                    className="text-lg font-semibold tracking-tight text-admin-text sm:text-xl"
                                >
                                    Reorder cars
                                </h2>

                                <p className="mt-0.5 text-xs text-admin-muted">
                                    {orderedCars.length} models in collection
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            disabled={isSaving}
                            onClick={onCancel}
                            aria-label="Close reorder dialog"
                            className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl
                                text-admin-muted transition-colors duration-200 hover:bg-admin-sidebar
                                hover:text-admin-text focus-visible:outline-2 focus-visible:outline-admin-primary"
                        >
                            <X size={19} strokeWidth={1.8} />
                        </button>
                    </div>

                    <p
                        id="reorder-cars-description"
                        className="mt-4 text-[13px] leading-relaxed text-admin-muted"
                    >
                        Drag a model using its handle or use the arrows to change its display position.
                    </p>
                </div>

                <motion.div
                    layoutScroll
                    className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-admin-bg/70 px-4 py-5 sm:px-6"
                >
                    <div inert={isSaving}>
                        <Reorder.Group
                            axis="y"
                            values={orderedCars}
                            onReorder={(items) => {
                                if (!isSaving) {
                                    setOrderedCars(items);
                                }
                            }}
                            className="flex flex-col gap-3"
                        >
                            {orderedCars.map((car, index) => (
                                <ReorderCarItem
                                    key={car.id}
                                    car={car}
                                    index={index}
                                    total={orderedCars.length}
                                    onMove={handleMove}
                                />
                            ))}
                        </Reorder.Group>
                    </div>
                </motion.div>

                <p
                    aria-live="polite"
                    aria-atomic="true"
                    className="sr-only"
                >
                    {announcement}
                </p>

                {error && (
                    <div
                        role="alert"
                        className="mx-5 mb-4 shrink-0 rounded-xl border border-admin-danger/15 bg-admin-danger/5
                            px-4 py-3 text-sm text-admin-danger sm:mx-7"
                    >
                        {error}
                    </div>
                )}

                <DemoNotice className="mx-5 mb-4 shrink-0 sm:mx-7">
                    Try rearranging cars using drag and drop or the arrow buttons.
                    Changes will be discarded when you close this dialog.
                </DemoNotice>

                <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-admin-border
                    bg-admin-card px-5 py-5 sm:px-7">
                    <div>
                        {hasChanges && (
                            <button
                                type="button"
                                disabled={isSaving}
                                onClick={handleReset}
                                className="cursor-pointer rounded-lg text-[13px] font-medium text-admin-muted 
                                    transition-colors duration-200 hover:text-admin-primary focus-visible:outline-2
                                    focus-visible:outline-admin-primary"
                            >
                                Reset order
                            </button>
                        )}
                    </div>

                    <div className="ml-auto flex items-center gap-3">
                        <button
                            ref={cancelRef}
                            type="button"
                            disabled={isSaving}
                            onClick={onCancel}
                            className="flex h-11 cursor-pointer items-center justify-center rounded-xl
                                border border-admin-border bg-admin-card px-4 text-sm font-medium text-admin-text
                                transition-colors duration-200 hover:bg-admin-sidebar focus-visible:outline-2
                                focus-visible:outline-offset-2 focus-visible:outline-admin-primary sm:px-5"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            disabled={!canManageContent || !hasChanges || isSaving}
                            title={
                                !canManageContent
                                    ? "Saving the order is disabled in demo mode"
                                    : undefined
                            }
                            onClick={handleSave}
                            className="flex h-11 cursor-pointer items-center justify-center
                                gap-2 rounded-xl bg-admin-primary px-4 text-sm font-medium
                                text-white transition-all duration-200
                                enabled:hover:bg-admin-primary-hover
                                disabled:cursor-not-allowed disabled:opacity-50
                                focus-visible:outline-2 focus-visible:outline-offset-2
                                focus-visible:outline-admin-primary
                                motion-safe:enabled:active:scale-[0.98] sm:px-5"
                        >
                            {isSaving ? (
                                <LoaderCircle
                                    size={17}
                                    strokeWidth={1.8}
                                    className="motion-safe:animate-spin"
                                />
                            ) : (
                                <Check
                                    size={17}
                                    strokeWidth={2}
                                    aria-hidden="true"
                                />
                            )}

                            {isSaving ? "Saving…" : "Save order"}
                        </button>
                    </div>
                </div>
            </motion.div>
        </dialog>
    );
};
