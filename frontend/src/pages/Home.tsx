import { useState } from "react";

import RevealSection from "../lib/RevealSection";

import { Heart, MessageCircle, ShoppingBag } from "lucide-react";

import { bugatti } from "../assets/svgs/bugatti";
import Veyron_FKP from "../assets/svgs/Veyron_FKP.svg";
import bugattiVideo from "../assets/videos/bugattiVideo.mp4";

import Solitaire from "../assets/svgs/Solitaire.svg";
import solitaireVideo from "../assets/videos/solitaireVideo.mp4";

import { laMaisonData } from "../data/laMaisonData.tsx";

import { Typewriter } from "react-simple-typewriter";

import {ourCarsData} from "../data/ourCarsData.tsx";

import chironMacaron from "../assets/images/chironMacaron.avif";

import { postData } from "../data/postData.tsx";

import { bugatti2 } from "../assets/svgs/bugatti2.tsx";

import linkedin from "../assets/svgs/linkedin.svg";
import twitter from "../assets/svgs/twitter.svg";
import instagram from "../assets/svgs/instagram.svg";
import youtube from "../assets/svgs/youtube.svg";

type langOptions = "English" | "Frencais";

export const Home = () => {
    const [mouse, setMouse] = useState({ x: 0, y: 0 });
    const [activeLang, setActiveLang] = useState<langOptions>("English");

    const handleActiveLang = (lang: langOptions) => {
        if(lang === "English")    setActiveLang("English");
        else    setActiveLang("Frencais");
    }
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
                
                <div className="grid lg:grid-cols-3 gap-12 lg:gap-8">
                    {laMaisonData.map((v) => {
                        return (
                            <div className="flex flex-col gap-2 group">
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
                        )}
                    )}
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
                                    <div
                                        key={car.id} 
                                        className="relative group overflow-hidden w-full h-full rounded-md"
                                    >
                                        <div className="absolute z-10 h-2/5 inset-x-0 top-0 bg-gradient-to-b from-black/50 to-transparent" />
                                        <img 
                                            src={car.img} 
                                            alt={car.imgAlt}
                                            className={`object-cover pointer-events-none transition-all 
                                                duration-400 group-hover:scale-105 ${car.video ? "group-hover:opacity-0" : ""}`}
                                        />
                                        <div className="absolute z-10 top-10 w-full flex flex-col items-center justify-center">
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

            <RevealSection className="max-w-7xl mx-auto pt-14 pb-50 px-4 sm:px-8 lg:px-4">
                <h1 className="font-[Barlow_Condensed] font-medium tracking-[2px] uppercase 
                    text-4xl xl:text-[64px] tracking-[1.5px] mb-12"
                >
                    Bugatti Live
                </h1>

                <div className="grid grid-cols-3 gap-3 lg:gap-6">
                    {postData.map((post) => {
                        return (
                            <div className="max-h-[64vh] relative overflow-hidden rounded-md">
                                <img src={post.img} alt={post.imgAlt} className="w-full h-full object-cover object-center" />
                                <div className="absolute bottom-3 left-3">
                                    <div className="flex items-center gap-2">
                                        <div className="flex items-center gap-1">
                                            <Heart size={16} className="fill-white" />
                                            {post.like}
                                        </div>
                                        <div className="flex items-center gap-1 text-sm">
                                            <MessageCircle size={16} className="fill-white" />
                                            {post.comment}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )})
                    }
                </div>

                <div className="flex justify-center">
                    <button className="mt-10 text-sm text-center font-[Barlow_Condensed] tracking-[2px] border 
                        border-white uppercase px-6 py-2.5 cursor-pointer hover:text-black hover:bg-white rounded-3xl">
                        <span className="font-semibold">
                            Load more post
                        </span>
                    </button>
                </div>
            </RevealSection>

            <div className="bg-grey-dark/1 text-white/80 px-4 pt-8 pb-2 lg:px-12 pt-16">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-4 mb-12">
                        <div className="flex flex-col gap-0.5 uppercase">
                            <h3 className="text-[17px] font-[Barlow_Condensed] tracking-widest text-white/50">
                                HYPER SPORTS CARS
                            </h3>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Tourbillon
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                W16 Mistral
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Bolide
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Chiron
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                La Voiture Noire
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Divo
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Centodieci
                            </div>
                        </div>
                        <div className="flex flex-col gap-0.5">
                            <h3 className="text-[17px] font-[Barlow_Condensed] uppercase tracking-widest text-white/50">
                                La Marque
                            </h3>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Discover BUGATTI
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Careers
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Newsroom
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Classic Icons
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Historic Models
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Racing Legends
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Les Patrons
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                La Maison Pur Sang
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Sur Mesure
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Dealer Finder
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Contact
                            </div>
                        </div>
                        <div className="flex flex-col gap-0.5">
                            <h3 className="text-[17px] font-[Barlow_Condensed] uppercase tracking-widest text-white/50">
                                Lifestyle
                            </h3>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Art of Living
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Apparel & Accessories
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Watches & Jewellery
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Collectibles & Model Cars
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Store
                            </div>
                        </div>
                        <div className="flex flex-col gap-0.5">
                            <h3 className="text-[17px] font-[Barlow_Condensed] uppercase tracking-widest text-white/50">
                                Customer Service
                            </h3>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Individual Service and Contact
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Maintenance
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Service Partner Network
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Passeport Tranquillite
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Warrantly
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Roadside Assistance
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                Genuine Parts
                            </div>
                            <div className="font-[Barlow_Condensed] tracking-wide font-medium">
                                BUGATTI Accessories
                            </div>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="lg:col-span-3 flex flex-col gap-4 mb-8">
                            <div className="text-white grid lg:grid-cols-2 text-lg gap-1.5 font-[Barlow_Condensed] tracking-wide font-semibold">
                                © 2026  BUGATTI Automobiles S.A.S.
                            </div>
                            <div className="text-sm font-semibold flex flex-wrap gap-x-9 gap-y-1.5">
                                <span>Legal Notice</span>
                                <span>Privacy Policy</span>
                                <span>Cookie Policy</span>
                                <span>Privacy Settings</span>
                                <span>Compliance & Whistleblower</span>
                                <span>Fuel Consumption</span>
                                <span>Modern Slavery Statement</span>
                                <span>Gender Equality Index</span>
                            </div>
                        </div>
                        <div className="flex flex-col gap-2">
                            <h3 className="text-[17px] font-[Barlow_Condensed] uppercase tracking-wider 
                                text-white font-semibold">
                                Language
                            </h3>
                            <div className="text-[15px] flex items-center gap-6">
                                <div 
                                    onClick={() => handleActiveLang("English")} 
                                    className={`${activeLang === "English" ? "text-white/50" : "text-white"}`}
                                >
                                    English
                                </div>
                                <div 
                                    onClick={() => handleActiveLang("Frencais")} 
                                    className={`${activeLang === "Frencais" ? "text-white/50" : "text-white"}`}
                                >
                                    French
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-0.5 mb-20">
                            <img src={linkedin} alt="LinkedIn logo" className="h-8 w-8" />
                            <img src={instagram} alt="Instagram logo" className="h-8 w-8" />
                            <img src={twitter} alt="Twitter logo" className="h-8 w-8" />
                            <img src={youtube} alt="Youtube logo" className="h-8 w-8" />
                        </div>
                    </div>
                </div>

                <div onMouseMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();

                    setMouse({
                        x: e.clientX - rect.left,
                        y: e.clientY - rect.top,
                        });
                    }}
                    style={{
                        maskImage: `radial-gradient(circle at ${mouse.x}px ${mouse.y}px, rgb(0,0,0)_0%, rgba(0,0,0,0)_60%))`,
                        WebkitMaskImage: `radial-gradient(circle at ${mouse.x}px ${mouse.y}px, white 0%, transparent 450px)`,
                    }}
                >
                    {bugatti2}
                </div>
            </div>
        </div>
    )
};
