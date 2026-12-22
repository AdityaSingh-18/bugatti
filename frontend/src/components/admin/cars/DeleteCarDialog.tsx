import { useLayoutEffect, useRef } from "react";
import { Trash2, LoaderCircle, X } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import type { Car } from "../../../types/car";

type Props = {
    car: Car;
    isDeleting: boolean;
    error: string | null;
    onCancel: () => void;
    onConfirm: () => void;
};

export const DeleteCarDialog = ({
    car,
    isDeleting,
    error,
    onCancel,
    onConfirm,
}: Props) => {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const cancelRef = useRef<HTMLButtonElement>(null);

    const reduceMotion = useReducedMotion();

    useLayoutEffect(() => {
        const dialog = dialogRef.current!;

        dialog.showModal();
        cancelRef.current?.focus();

        return () => dialog.close();
    }, []);

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="delete-car-title"
            aria-describedby="delete-car-description"
            aria-busy={isDeleting}
            onCancel={(event) => {
                event.preventDefault();

                if (!isDeleting) {
                    onCancel();
                }
            }}
            className="m-auto w-[calc(100%-2rem)] max-w-[460px] max-h-[90dvh] rounded-3xl border-0 bg-transparent
                p-0 text-admin-text overflow-y-auto backdrop:bg-admin-text/30 backdrop:backdrop-blur-[4px]"
        >
            <motion.div
                initial={reduceMotion ? false : {
                    opacity: 0,
                    scale: 0.96,
                    y: 10,
                }}
                animate={{
                    opacity: 1,
                    scale: 1,
                    y: 0,
                }}
                transition={{
                    duration: 0.28,
                    ease: [0.22, 1, 0.36, 1],
                }}
                className="rounded-3xl border border-admin-border bg-admin-card p-5 sm:p-6"
            >
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl 
                            bg-admin-rose text-admin-danger">
                            <Trash2
                                size={19}
                                strokeWidth={1.8}
                                aria-hidden="true"
                            />
                        </div>

                        <h2
                            id="delete-car-title"
                            className="text-lg font-semibold tracking-tight text-admin-text"
                        >
                            Delete car
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isDeleting}
                        aria-label="Close dialog"
                        className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl
                            text-admin-muted transition-colors duration-200 hover:bg-admin-sidebar hover:text-admin-text
                            focus-visible:outline-2 focus-visible:outline-admin-primary"
                    >
                        <X size={18} strokeWidth={1.8} />
                    </button>
                </div>

                <p
                    id="delete-car-description"
                    className="mt-5 text-sm leading-6 text-admin-muted"
                >
                    Are you sure you want to remove this car from
                    your collection?
                </p>

                <div className="mt-4 flex items-center gap-3.5 rounded-2xl border border-admin-border bg-admin-bg/80 p-3">
                    <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl bg-admin-sidebar">
                        <img
                            src={car.img}
                            alt={car.imgAlt}
                            className="size-full object-cover object-center"
                        />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
                        <h3 className="text-sm font-semibold tracking-tight text-admin-text [overflow-wrap:anywhere]">
                            {car.name}
                        </h3>

                        <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium
                                ${car.isPublished
                                    ? "bg-admin-success/10 text-admin-success"
                                    : "bg-admin-peach text-admin-text"
                                }`}
                        >
                            <span className={`size-1.5 rounded-full
                                ${car.isPublished
                                    ? "bg-admin-success"
                                    : "bg-admin-warning"
                                }`}
                            />
                            {car.isPublished ? "Published" : "Draft"}
                        </span>
                    </div>

                    <span className="shrink-0 self-start pt-1 text-xs
                        font-medium tabular-nums text-admin-muted/70">
                        #{String(car.displayOrder).padStart(2, "0")}
                    </span>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-admin-muted">
                    This will permanently delete the car from your collection.
                    This action cannot be undone.
                </p>

                {error && (
                    <div
                        role="alert"
                        className="mt-4 rounded-xl border border-admin-danger/15 bg-admin-danger/5 px-4 py-3 text-sm text-admin-danger"
                    >
                        {error}
                    </div>
                )}

                <div className="mt-6 grid grid-cols-2 gap-3">
                    <button
                        ref={cancelRef}
                        type="button"
                        onClick={onCancel}
                        disabled={isDeleting}
                        className="flex h-11 cursor-pointer items-center justify-center rounded-xl
                            border border-admin-border bg-admin-card text-sm font-medium
                            text-admin-text transition-all duration-200 ease-out
                            hover:bg-admin-sidebar hover:border-admin-primary/20
                            focus-visible:outline-2 focus-visible:outline-offset-2
                            focus-visible:outline-admin-primary motion-safe:active:scale-[0.98]
                            disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isDeleting}
                        className="flex h-11 cursor-pointer items-center justify-center gap-2
                            rounded-xl bg-admin-danger text-sm font-medium text-white
                            shadow-sm transition-all duration-200 ease-out
                            hover:brightness-95 hover:shadow-md focus-visible:outline-2
                            focus-visible:outline-offset-2 focus-visible:outline-admin-danger
                            motion-safe:active:scale-[0.98] disabled:cursor-wait
                            disabled:opacity-65"
                    >
                        {isDeleting ? (
                            <LoaderCircle
                                size={17}
                                strokeWidth={1.8}
                                className="motion-safe:animate-spin"
                            />
                        ) : (
                            <Trash2
                                size={16}
                                strokeWidth={1.8}
                                aria-hidden="true"
                            />
                        )}

                        {isDeleting ? "Deleting…" : "Delete car"}
                    </button>
                </div>
            </motion.div>
        </dialog>
    );
};
