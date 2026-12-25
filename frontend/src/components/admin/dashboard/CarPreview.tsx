import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import type { Car } from "../../../types/car";

type Props = {
    cars: Car[];
};

export const CarPreview = ({ cars }: Props) => {
    const [currentIndex, setCurrentIndex] = useState(0);

    const reduceMotion = useReducedMotion();

    const totalCars = cars.length;
    const currentCar = cars[currentIndex];

    const handlePrevious = () => {
        setCurrentIndex((prev) => (prev - 1 + totalCars) % totalCars);
    };

    const handleNext = () => {
        setCurrentIndex((prev) => (prev + 1) % totalCars);
    };

    if (!currentCar) {
        return (
            <div className="flex items-center justify-center min-h-80 rounded-2xl bg-admin-card border border-admin-border">
                <p className="text-sm text-admin-muted">
                    No cars available.
                </p>
            </div>
        );
    }

    return (
        <motion.section
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: 0.45,
                delay: reduceMotion ? 0 : 0.25,
                ease: [0.22, 1, 0.36, 1],
            }}
            aria-label="Car collection preview"
            className="flex flex-col min-w-0 bg-admin-card border border-admin-border rounded-2xl shadow-admin-card overflow-hidden"
        >
            <div className="flex items-center justify-between gap-3 px-5 py-5 border-b border-admin-border">
                <h2 className="text-lg font-semibold tracking-tight text-admin-text">
                    Car Collection
                </h2>

                <span className="text-xs font-medium text-admin-muted bg-admin-sidebar px-3 py-1.5 rounded-full
                    shrink-0 tabular-nums">
                    {String(currentIndex + 1).padStart(2, "0")}
                    {" / "}
                    {String(totalCars).padStart(2, "0")}

                </span>
            </div>

            <div className="relative flex-1 min-h-80 sm:min-h-100 xl:min-h-60 m-4 rounded-xl overflow-hidden bg-zinc-900">
                <AnimatePresence initial={false}>
                    <motion.img
                        key={currentCar.id}
                        src={currentCar.img}
                        alt={currentCar.imgAlt}
                        initial={{
                            opacity: 0,
                            scale: reduceMotion ? 1 : 1.04,
                        }}
                        animate={{
                            opacity: 1,
                            scale: 1,
                        }}
                        exit={{ opacity: 0 }}
                        transition={{
                            duration: reduceMotion ? 0 : 0.5,
                            ease: "easeInOut",
                        }}
                        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
                    />
                </AnimatePresence>

                <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/10 to-transparent pointer-events-none" />

                <div
                    aria-live="polite"
                    aria-atomic="true"
                    className="absolute bottom-0 inset-x-0 p-6 text-white"
                >
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                            key={currentCar.id}
                            initial={{
                                opacity: 0,
                                y: reduceMotion ? 0 : 8,
                            }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{
                                opacity: 0,
                                y: reduceMotion ? 0 : -8,
                            }}
                            transition={{
                                duration: reduceMotion ? 0 : 0.25,
                            }}
                        >
                            <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                                {currentCar.name}
                            </h3>

                            <p className="mt-1 text-sm text-white/80">
                                {currentCar.text}
                            </p>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>

            {totalCars > 1 && (
                <div className="flex items-center justify-center gap-1 pb-3">
                    {cars.map((car, index) => (
                        <button
                            key={car.id}
                            type="button"
                            onClick={() => setCurrentIndex(index)}
                            aria-label={`View ${car.name}`}
                            aria-pressed={currentIndex === index}
                            className="flex items-center justify-center h-7 min-w-6 cursor-pointer"
                        >
                            <span
                                className={`h-1.5 rounded-full motion-safe:transition-all duration-300
                                    ${currentIndex === index
                                        ? "w-6 bg-admin-primary"
                                        : "w-1.5 bg-admin-border"
                                    }`}
                            />
                        </button>
                    ))}
                </div>
            )}

            <div className="flex items-center justify-between gap-3 px-5 py-4 border-t border-admin-border">
                <Link
                    to="/admin/cars"
                    className="group flex items-center gap-2 text-sm font-medium text-admin-primary
                        hover:text-admin-primary-hover transition-colors duration-200"
                >
                    Manage Cars

                    <ArrowUpRight
                        size={16}
                        strokeWidth={1.7}
                        className="transition-transform duration-200 motion-safe:group-hover:translate-x-0.5
                            motion-safe:group-hover:-translate-y-0.5"
                    />
                </Link>

                {totalCars > 1 && (
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={handlePrevious}
                            aria-label="Previous car"
                            className="flex items-center justify-center size-10 rounded-full border border-admin-border
                                text-admin-text hover:bg-admin-primary hover:text-white hover:border-admin-primary
                                transition-colors duration-200 cursor-pointer"
                        >
                            <ChevronLeft size={18} strokeWidth={1.7} />
                        </button>

                        <button
                            type="button"
                            onClick={handleNext}
                            aria-label="Next car"
                            className="flex items-center justify-center size-10 rounded-full border border-admin-border
                                text-admin-text hover:bg-admin-primary hover:text-white hover:border-admin-primary
                                transition-colors duration-200 cursor-pointer"
                        >
                            <ChevronRight size={18} strokeWidth={1.7} />
                        </button>
                    </div>
                )}
            </div>
        </motion.section>
    );
};
