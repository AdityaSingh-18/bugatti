import { useRef } from "react";
import { useInView } from "framer-motion";

import RevealSection from "../../animations/RevealSection";

import type { Banner } from "../../../types/banner";

type Props = {
    feature: Banner;
};

export const FeatureSection = ({ feature }: Props) => {
    const videoRef = useRef<HTMLVideoElement>(null);

    const shouldLoad = useInView(videoRef, {
        once: true,
        margin: "400px 0px",
    });

    const buttonClass = `mt-5 text-sm text-center font-[Barlow_Condensed] tracking-[2px] border
        border-white uppercase px-6 py-2.5 cursor-pointer hover:text-black hover:bg-white rounded-3xl`;

    return (
        <RevealSection className="px-4 sm:px-8 xl:px-12 pt-8 mt-8 mb-16 bg-black h-screen">
            <div className="group relative h-full overflow-hidden rounded-lg">
                <video
                    ref={videoRef}
                    src={shouldLoad ? feature.video : undefined}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="absolute z-0 inset-0 pointer-events-none w-full h-full object-cover
                        transition-transform duration-400 group-hover:scale-105"
                />

                <div className="relative z-10 h-full flex flex-col items-center justify-center">
                    <div className="select-none invert w-2/3 md:w-1/2 max-w-xl mx-auto cursor-pointer">
                        <div className="pointer-events-none h-full w-full">
                            <img
                                alt={feature.logoAlt}
                                src={feature.logo}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-contain"
                            />
                        </div>
                    </div>

                    <p className="mt-5 text-[17px] font-[Barlow_Condensed] text-center tracking-[2.5px] uppercase">
                        {feature.subtitle}
                    </p>

                    <div className="flex justify-center">
                        {feature.buttonUrl ? (
                            <a
                                href={feature.buttonUrl}
                                className={buttonClass}
                            >
                                {feature.buttonText}
                            </a>
                        ) : (
                            <button
                                type="button"
                                className={buttonClass}
                            >
                                {feature.buttonText}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </RevealSection>
    );
};
