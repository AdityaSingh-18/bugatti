import RevealSection from "../../animations/RevealSection.tsx";

import { laMaisonData } from "../../../data/laMaisonData.tsx";

export const LaMaisonSection = () => {
    return (
        <RevealSection className="max-w-7xl mx-auto py-14 px-4 sm:px-8 lg:px-4">
            <h1 className="font-[Barlow_Condensed] font-medium tracking-[2px] uppercase
                text-4xl xl:text-[64px] tracking-[1.5px] mb-12"
            >
                La Maison Bugatti
            </h1>

            <div className="grid lg:grid-cols-3 gap-12 lg:gap-8">
                {laMaisonData.map((v) => {
                    return (
                        <div key={v.id} className="flex flex-col gap-2 group">
                            <div className="w-full h-full rounded-md mb-1 lg:mb-2 overflow-hidden pointer-events-none">
                                <img
                                    src={v.img}
                                    alt={v.alt}
                                    className="aspect-video object-cover transition-transform duration-400
                                        group-hover:scale-105"
                                />
                            </div>

                            <h2 className="font-[Barlow_Condensed] tracking-[2px] text-2xl lg:text-4xl uppercase font-medium">
                                {v.text}
                            </h2>

                            <p className="font-[Barlow_Condensed] text-xs tracking-[2.5px] uppercase underline underline-offset-6">
                                Learn More
                            </p>
                        </div>
                    );
                })}
            </div>
        </RevealSection>
    );
};
