import RevealSection from "../../animations/RevealSection";

import { Navbar } from "../Navbar";

import Veyron_FKP from "../../../assets/svgs/Veyron_FKP.svg";
import bugattiVideo from "../../../assets/videos/bugattiVideo.mp4";

export const HeroSection = () => {
    return (
        <RevealSection className="group relative w-full h-full pb-16 overflow-hidden">
            <video
                src={bugattiVideo}
                autoPlay
                loop
                muted
                playsInline
                className="absolute inset-0 pointer-events-none w-full h-full object-cover
                    transition-transform duration-400 group-hover:scale-105"
            />

            <div className="absolute bottom-0 h-40 w-full bg-gradient-to-b from-transparent to-black" />

            <div className="relative z-10 h-full">
                <Navbar />

                <div className="select-none invert w-2/3 md:w-1/2 max-w-xl mx-auto cursor-pointer">
                    <div className="pointer-events-none h-full w-full">
                        <img
                            alt="Veyron FKP Logo"
                            src={Veyron_FKP}
                            className="h-full w-full object-contain"
                        />
                    </div>
                </div>

                <p className="mt-5 text-[17px] font-[Barlow_Condensed] text-center tracking-[2.5px] uppercase">
                    Honoring The Veyron and its Visionary Creator
                </p>

                <div className="flex justify-center">
                    <button className="mt-5 text-sm text-center font-[Barlow_Condensed] tracking-[2px] border
                        border-white uppercase px-6 py-2.5 cursor-pointer hover:text-black hover:bg-white rounded-3xl">
                        Witness the Legend
                    </button>
                </div>
            </div>
        </RevealSection>
    );
};
