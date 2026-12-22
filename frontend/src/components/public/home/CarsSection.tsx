import RevealSection from "../../animations/RevealSection";

import { CarCard } from "./CarCard";

import { useCars } from "../../../hooks/useCars";

export const CarsSection = () => {
    const {
        cars,
        isLoading,
        error,
        refetch,
    } = useCars("public");

    if (!isLoading && !error && cars.length === 0) {
        return null;
    }

    return (
        <RevealSection className="max-w-7xl mx-auto py-14 px-4 sm:px-8 lg:px-4">
            <h1 className="font-[Barlow_Condensed] font-medium tracking-[2px] uppercase
                text-4xl xl:text-[64px] tracking-[1.5px] mb-12"
            >
                Our Hyper Sports Cars
            </h1>

            <div className="w-full h-full rounded-md border border-white/20">
                <div className="relative w-full px-3 sm:px-6 md:px-12 py-3 sm:py-6 md:py-12">
                    <div className="absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-white/10 to-transparent" />

                    {isLoading ? (
                        <div
                            role="status"
                            aria-label="Loading cars"
                            className="relative w-full max-w-screen-lg mx-auto grid md:grid-cols-2 gap-6 lg:gap-9"
                        >
                            {Array.from({ length: 6 }).map((_, index) => (
                                <div
                                    key={index}
                                    className="aspect-[4/5] rounded-md bg-white/5 motion-safe:animate-pulse"
                                />
                            ))}
                        </div>
                    ) : error ? (
                        <div
                            role="alert"
                            className="relative flex min-h-72 flex-col items-center justify-center gap-5"
                        >
                            <p className="text-sm text-white/70">
                                Unable to load the car collection.
                            </p>

                            <button
                                type="button"
                                onClick={refetch}
                                className="border border-white rounded-full px-6 py-2.5 text-sm uppercase
                                    font-[Barlow_Condensed] tracking-[2px] cursor-pointer transition-colors
                                    hover:bg-white hover:text-black"
                            >
                                Try again
                            </button>
                        </div>
                    ) : (
                        <div className="relative w-full max-w-screen-lg mx-auto grid md:grid-cols-2 gap-6 lg:gap-9">
                            {cars.map((car) => (
                                <CarCard key={car.id} car={car} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </RevealSection>
    );
};
