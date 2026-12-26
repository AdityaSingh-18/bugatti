import { useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

import type { Car } from "../../../types/car";

type Props = {
    car: Car;
};

export const CarCard = ({ car }: Props) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const isHovered = useRef(false);

    const [isPlaying, setIsPlaying] = useState(false);

    const reduceMotion = useReducedMotion();

    // Load and play video on hover
    const handlePointerEnter = (
        event: React.PointerEvent<HTMLDivElement>
    ) => {
        if (
            !car.video ||
            reduceMotion ||
            event.pointerType !== "mouse"
        ) {
            return;
        }

        const video = videoRef.current;

        if (!video) return;

        isHovered.current = true;

        // Request video only on first hover
        if (video.getAttribute("src") !== car.video) {
            video.src = car.video;
        }

        void video.play().catch(() => {
            if (video.paused) {
                setIsPlaying(false);
            }
        });
    };

    // Pause video and restore the car image
    const handlePointerLeave = () => {
        isHovered.current = false;

        videoRef.current?.pause();

        setIsPlaying(false);
    };

    return (
        <div
            className="relative group overflow-hidden w-full h-full rounded-md"
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handlePointerLeave}
            onPointerCancel={handlePointerLeave}
        >
            <div className="absolute z-10 h-2/5 inset-x-0 top-0 bg-gradient-to-b from-black/50 to-transparent" />

            <img
                src={car.img}
                alt={car.imgAlt}
                loading="lazy"
                decoding="async"
                className="object-cover pointer-events-none transition-all
                    duration-400 group-hover:scale-105"
            />

            <div className="absolute z-10 top-10 w-full flex flex-col items-center justify-center">
                <div className="w-full text-sm font-[Barlow_Condensed] tracking-[2px] text-center uppercase">
                    {car.text}
                </div>

                <img
                    src={car.logo}
                    alt={car.name}
                    loading="lazy"
                    decoding="async"
                    className="h-28 invert"
                />
            </div>

            <div className="absolute z-10 bottom-10 w-full flex flex-col items-center justify-center
                text-[13px] uppercase font-[Barlow_Condensed] tracking-[2px] underline underline-offset-5">
                Learn More
            </div>

            {car.video && !reduceMotion && (
                <video
                    ref={videoRef}
                    preload="none"
                    loop
                    muted
                    playsInline
                    aria-hidden="true"
                    onPlaying={() => {
                        if (isHovered.current) {
                            setIsPlaying(true);
                        }
                    }}
                    onError={() => setIsPlaying(false)}
                    className={`object-cover w-full h-full absolute inset-0 pointer-events-none
                        transition-opacity duration-600
                        ${isPlaying ? "opacity-100" : "opacity-0"}`}
                />
            )}
        </div>
    );
};
