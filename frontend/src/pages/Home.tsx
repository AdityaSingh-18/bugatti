import RevealSection from "../lib/RevealSection";

import { ShoppingBag } from "lucide-react";

import { bugatti } from "../assets/svgs/bugatti";
import Veyron_FKP from "../assets/svgs/Veyron_FKP.svg";
import bugattiVideo from "../assets/videos/bugattiVideo.mp4";

import Solitaire from "../assets/svgs/Solitaire.svg";
import solitaireVideo from "../assets/videos/solitaireVideo.mp4";

import discoverBugatti from "../assets/images/discoverBugatti.avif"
import ourHistory from "../assets/images/ourHistory.avif"
import careersBugatti from "../assets/images/careersBugatti.avif"

import { Typewriter } from "react-simple-typewriter";

import {ourCarsData} from "../data/ourCarsData.tsx";

export const Home = () => {
    return (
        <div className="bg-black text-white">
            <RevealSection className="group relative w-full h-full pb-16 overflow-hidden">
                <video src={bugattiVideo} autoPlay loop muted playsInline 
                    className="absolute inset-0 pointer-events-none w-full h-full object-cover
                        transition-transform duration-400 group-hover:scale-105"
                />

                <div className="absolute bottom-0 h-40 w-full bg-gradient-to-b from-transparent to-black" />

                <div className="relative z-10 h-full">
                    <nav className="flex items-center justify-between gap-4 px-6 md:px-12 py-10 bg-gradient-to-b 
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

            <RevealSection className="px-4 sm:px-8 xl:px-12 pt-8 mt-8 mb-16 bg-black h-screen ">
                <div className="group relative h-full overflow-hidden rounded-lg">
                    <video src={solitaireVideo} autoPlay loop muted playsInline 
                        className="absolute z-0 inset-0 pointer-events-none w-full h-full object-cover
                            transition-transform duration-400 group-hover:scale-105"
                    />

                    <div className="relative z-10 h-full flex flex-col items-center justify-center">
                        <div className="select-none invert w-2/3 md:w-1/2 max-w-xl mx-auto cursor-pointer">
                            <div className="pointer-events-none h-full w-full">
                                <img 
                                    alt="Solitaire Logo" 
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
                            <img 
                                src={discoverBugatti} 
                                alt="Discover Bugatti" 
                                className="aspect-video object-cover transition-transform duration-400 
                                    group-hover:scale-105"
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
                            <img 
                                src={ourHistory} 
                                alt="ourHistory" 
                                className="aspect-video object-cover transition-transform duration-400 
                                    group-hover:scale-105"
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
                            <img 
                                src={careersBugatti} 
                                alt="Career At Bugatti" 
                                className="aspect-video object-cover transition-transform duration-400 
                                    group-hover:scale-105"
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
                                    <div className="relative group overflow-hidden w-full h-full rounded-md">
                                        <div className="absolute z-10 h-2/5 inset-x-0 top-0 bg-gradient-to-b from-black/50 to-transparent" />
                                        <img 
                                            src={car.img} 
                                            alt={car.imgAlt}
                                            className={`object-cover pointer-events-none transition-all 
                                                duration-400 group-hover:scale-105 ${car.video ? "group-hover:opacity-0" : ""}`}
                                        />
                                        <div className="absolute z-10 top-10 w-full flex flex-col items-center justify center">
                                            <div className="w-full text-sm font-[Barlow_Condensed] tracking-[2px] text-center 
                                                uppercase">
                                                {car.text}
                                            </div>
                                            <img 
                                                src={car.logo} 
                                                alt="Tourbillon logo" 
                                                className="h-28 invert" 
                                            />
                                        </div>
                                        <div className="absolute z-10 bottom-10 w-full flex flex-col items-center justify center 
                                            text-[13px] uppercase font-[Barlow_Condensed] tracking-[2px] underline underline-offset-5">
                                            Learn More
                                        </div>
                                        {car.video && <video src={car.video} autoPlay loop muted playsInline
                                            className="object-cover w-full h-full absolute inset-0 opacity-0 
                                                group-hover:opacity-100 transition-all duration-600" 
                                        />}
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>
            </RevealSection>
        </div>
    )
};
