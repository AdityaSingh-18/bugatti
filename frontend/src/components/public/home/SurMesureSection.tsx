import RevealSection from "../../animations/RevealSection";

import chironMacaron from "../../../assets/images/chironMacaron.avif";

export const SurMesureSection = () => {
    return (
        <RevealSection className="max-w-7xl mx-auto py-12 px-4 sm:px-8 lg:px-4">
            <h1 className="font-[Barlow_Condensed] font-medium tracking-[2px] uppercase text-4xl xl:text-[64px]
                tracking-[1.5px] mb-4"
            >
                Bugatti sur mesure
            </h1>

            <p className="text-sm lg:text-lg font-medium mb-12">
                The pinnacle of automotive engineering and ultra-luxury lifestyle.
            </p>

            <div className="border border-white/20 rounded-md">
                <div className="grid lg:grid-cols-2">
                    <div className="group max-h-screen h-full w-full overflow-hidden">
                        <img
                            src={chironMacaron}
                            alt="Chiron Macaron"
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full pointer-events-none object-cover transition-transform duration-400
                                group-hover:scale-105"
                        />
                    </div>

                    <div className="flex flex-col items-start justify-between gap-6 md:gap-12 p-6 md:p-12 bg-white/10">
                        <div className="flex flex-col items-start justify-start gap-3 md:gap-6">
                            <div className="text-[42px] lg:text-6xl font-[Barlow_Condensed] leading-none tracking-[1.5px] uppercase">
                                Heritage, craftsmanship and innovation
                            </div>

                            <div className="max-w-[70%] text-md lg:text-lg leading-tight font-[Barlow_Condensed] tracking-[1.5px]">
                                At BUGATTI, we translate our customers' visions to create unique pieces of
                                personalized automotive art.
                            </div>
                        </div>

                        <div className="text-[13px] uppercase font-[Barlow_Condensed] tracking-[2px] underline underline-offset-5">
                            Learn More about sur mesure
                        </div>
                    </div>
                </div>
            </div>
        </RevealSection>
    );
};