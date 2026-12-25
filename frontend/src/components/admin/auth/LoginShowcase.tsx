import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

import { useCars } from "../../../hooks/useCars";

export const LoginShowcase = () => {
    const reduceMotion = useReducedMotion();

    const { cars } = useCars("public");

    const [failedImage, setFailedImage] = useState<string | null>(null);

    const car = cars[0];
    const showImage = car && failedImage !== car.img;

    return (
        <aside
            aria-label="Bugatti collection"
            className="relative hidden min-h-dvh overflow-hidden bg-[#18231F] lg:flex lg:flex-col"
        >
            {/* Background image */}
            {showImage && (
                <motion.img
                    key={car.id}
                    src={car.img}
                    alt=""
                    initial={
                        reduceMotion
                            ? false
                            : { opacity: 0, scale: 1.06 }
                    }
                    animate={{
                        opacity: 1,
                        scale: 1,
                    }}
                    transition={{
                        duration: reduceMotion ? 0 : 1.3,
                        ease: [0.22, 1, 0.36, 1],
                    }}
                    onError={() => setFailedImage(car.img)}
                    className="absolute inset-0 size-full object-cover object-center"
                />
            )}

            {/* Background overlays */}
            <div className="absolute inset-0 bg-black/15" />

            <div className="absolute inset-0 bg-linear-to-b from-black/50 via-transparent to-black/80"/>

            {/* Brand identity */}
            <div className="relative z-10 flex items-center justify-between px-10 py-10 xl:px-14 xl:py-12">
                <span className="text-2xl font-bold tracking-[5px] text-white">
                    BUGATTI
                </span>

                <span className="text-[10px] font-medium uppercase tracking-[2.5px] text-white/70">
                    Molsheim, France
                </span>
            </div>

            {/* Collection information */}
            <motion.div
                initial={
                    reduceMotion
                        ? false
                        : { opacity: 0, y: 18 }
                }
                animate={{
                    opacity: 1,
                    y: 0,
                }}
                transition={{
                    duration: 0.7,
                    delay: reduceMotion ? 0 : 0.2,
                    ease: [0.22, 1, 0.36, 1],
                }}
                className="relative z-10 mt-auto px-10 pb-12 xl:px-14 xl:pb-16"
            >
                <div className="mb-5 flex items-center gap-3">
                    <span className="h-px w-8 bg-white/60" />

                    <span className="text-[10px] font-medium uppercase tracking-[3px] text-white/75">
                        The Collection
                    </span>
                </div>

                <h2 className="max-w-xl text-4xl font-medium tracking-tight text-white xl:text-5xl">
                    {car?.name ?? "Bugatti"}
                </h2>

                <p className="mt-4 max-w-md text-sm leading-relaxed text-white/70 xl:text-base">
                    {car?.text ?? "A legacy of craftsmanship and innovation."}
                </p>
            </motion.div>
        </aside>
    );
};
