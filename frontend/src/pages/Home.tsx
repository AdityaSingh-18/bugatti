import { ShoppingBag } from "lucide-react";
import video1 from "../assets/videos/video1.mp4";
import video2 from "../assets/videos/video2.mp4";
import { bugatti } from "../assets/svgs/bugatti";
import Veyron_FKP from "../assets/svgs/Veyron_FKP.svg";
import Solitaire from "../assets/svgs/Solitaire.svg";
import RevealSection from "../lib/RevealSection";

import discoverBugatti from "../assets/images/discoverBugatti.avif"
import ourHistory from "../assets/images/ourHistory.avif"
import careersBugatti from "../assets/images/careersBugatti.avif"
import { Typewriter } from "react-simple-typewriter";

export const Home = () => {
    return (
        <div className="bg-black text-white">
            <RevealSection className="group relative w-full h-full pb-16 overflow-hidden">
                <video src={video1} autoPlay loop muted playsInline 
                    className="absolute inset-0 pointer-events-none w-full h-full object-cover
                        transition-transform duration-400 group-hover:scale-105"
                />

                <div className="absolute bottom-0 h-40 w-full bg-gradient-to-b from-transparent to-black" />

                <div className="relative z-10 h-full ">
                    <nav className="flex items-center justify-between gap-4 px-12 py-10 bg-gradient-to-b 
                        from-black/80 to-transparent"
                    >
                        <button className="flex items-center justify-between gap-3 px-2 py-1 cursor-pointer 
                            uppercase rounded-sm focus:outline-none hover:bg-white/20"
                        >
                            <div className="flex flex-col items-center justify-between gap-1.5">
                                <span className="w-5 h-[1px] bg-white" />
                                <span className="w-5 h-[1px] bg-white" />
                            </div>
                            <span className="font-[Barlow_Condensed] tracking-[2.5px]">
                                Menu 
                            </span>
                        </button>
                        <div className="cursor-pointer">
                            {bugatti}
                        </div>
                        <button className="flex items-center justify-between gap-3 px-2 py-1 cursor-pointer 
                            uppercase rounded-sm focus:outline-none hover:bg-white/20"
                        >
                            <span className="font-[Barlow_Condensed] tracking-[2.5px]">
                                Store
                            </span>
                            <ShoppingBag size={18} />
                        </button>
                    </nav>
                    
                    <div className="select-none invert w-2/3 md:w-1/2 max-w-xl mx-auto cursor-pointer">
                        <div className="pointer-events-none h-full w-full">
                            <img 
                                alt="Veyron_FKP_logo_ld-no-whitespace.svg" 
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

            <RevealSection className="px-4 sm:px-8 xl:px-12 pt-8 mt-8 mb-16 bg-black h-screen ">
                <div className="group relative h-full overflow-hidden rounded-lg">
                    <video src={video2} autoPlay loop muted playsInline 
                        className="absolute z-0 inset-0 pointer-events-none w-full h-full object-cover
                            transition-transform duration-400 group-hover:scale-105"
                    />

                    <div className="relative z-10 h-full flex flex-col items-center justify-center">
                        <div className="select-none invert w-2/3 md:w-1/2 max-w-xl mx-auto cursor-pointer">
                            <div className="pointer-events-none h-full w-full">
                                <img 
                                    alt="Veyron_FKP_logo_ld-no-whitespace.svg" 
                                    src={Solitaire} 
                                    className="h-full w-full object-contain" 
                                />
                            </div>
                        </div>
                        <p className="mt-5 text-[17px] font-[Barlow_Condensed] text-center tracking-[2.5px] uppercase">
                            Rooted in tradition. Build to leave a legacy.
                        </p>
                        <div className="flex justify-center">
                            <button className="mt-5 text-sm text-center font-[Barlow_Condensed] tracking-[2px] border 
                                border-white uppercase px-6 py-2.5 cursor-pointer hover:text-black hover:bg-white rounded-3xl">
                                Discover the programme solitaire
                            </button>
                        </div>
                    </div>
                </div>
            </RevealSection>

            <RevealSection className="max-w-7xl mx-auto py-14 px-4 sm:px-8 lg:px-4">
                <h1 className="font-[Barlow_Condensed] font-medium tracking-[2px] uppercase 
                    text-4xl xl:text-[64px] tracking-[1.5px] mb-12"
                >
                    La Maison Bugatti
                </h1>
                
                <div className="grid grid lg:grid-cols-3 gap-12 lg:gap-8">
                    <div className="flex flex-col gap-3 group">
                        <div className="w-full h-full rounded-md mb-2 overflow-hidden pointer-events-none">
                            <img src={discoverBugatti} alt="Discover Bugatti" className="w-full h-full pointer-events-none 
                                aspect-video object-cover overflow-hidden transition-transform duration-400 group-hover:scale-105"
                            />
                        </div>
                        <h2 className="font-[Barlow_Condensed] tracking-[2px]  text-4xl uppercase font-medium">
                            Discover Bugatti
                        </h2>
                        <p className="font-[Barlow_Condensed] text-xs tracking-[2.5px] uppercase underline underline-offset-6">
                            Learn More
                        </p>
                    </div>
                    <div className="flex flex-col gap-3 group">
                        <div className="w-full h-full rounded-md mb-2 overflow-hidden pointer-events-none">
                            <img src={ourHistory} alt="ourHistory" className="w-full h-full pointer-events-none 
                                aspect-video object-cover overflow-hidden transition-transform duration-400 group-hover:scale-105"
                            />
                        </div>
                        <h2 className="font-[Barlow_Condensed] tracking-[2px] text-4xl uppercase font-medium">
                            Our History
                        </h2>
                        <p className="font-[Barlow_Condensed] text-xs tracking-[2.5px] uppercase underline underline-offset-6">
                            Learn More
                        </p>
                    </div>
                    <div className="flex flex-col gap-3 group">
                        <div className="w-full h-full rounded-md mb-2 overflow-hidden pointer-events-none">
                            <img src={careersBugatti} alt="Career At Bugatti" className="w-full h-full pointer-events-none 
                                aspect-video object-cover overflow-hidden transition-transform duration-400 group-hover:scale-105"
                            />
                        </div>
                        <h2 className="font-[Barlow_Condensed] tracking-[2px] text-4xl uppercase font-medium">
                            Careers at Bugatti
                        </h2>
                        <p className="font-[Barlow_Condensed] text-xs tracking-[2.5px] uppercase underline underline-offset-6">
                            Learn More
                        </p>
                    </div>
                </div>
            </RevealSection>
            
            <RevealSection className="font-[Dancing_Script] max-w-7xl h-80 flex items-center justify-start text-center 
                mx-auto px-4 uppercase  font-bold text-4xl lg:text-6xl">
                <Typewriter
                    words={[
                        "If comparable, it is no longer Bugatti",
                        "Crafted beyond the limits of possibility",
                        "Born from speed. Driven by perfection",
                    ]}
                    loop
                    typeSpeed={50}
                    deleteSpeed={30}
                    delaySpeed={2500}
                />
            </RevealSection>
        </div>
    )
};
