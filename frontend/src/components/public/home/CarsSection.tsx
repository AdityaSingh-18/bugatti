import RevealSection from "../../../lib/RevealSection";

import { CarCard } from "./CarCard";

import { ourCarsData } from "../../../data/ourCarsData.tsx";

export const CarsSection = () => {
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

                    <div className="relative w-full max-w-screen-lg mx-auto grid md:grid-cols-2 gap-6 lg:gap-9">
                        {ourCarsData.map((car) => {
                            return (
                                <CarCard
                                    key={car.id}
                                    car={car}
                                />
                            );
                        })}
                    </div>
                </div>
            </div>
        </RevealSection>
    );
};