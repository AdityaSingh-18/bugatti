import { useState } from "react";

import { FooterLogo } from "./FooterLogo";

import linkedin from "../../assets/svgs/linkedin.svg";
import twitter from "../../assets/svgs/twitter.svg";
import instagram from "../../assets/svgs/instagram.svg";
import youtube from "../../assets/svgs/youtube.svg";

type langOptions = "English" | "Frencais";

export const Footer = () => {
    const [activeLang, setActiveLang] = useState<langOptions>("English");

    const handleActiveLang = (lang: langOptions) => {
        if (lang === "English") setActiveLang("English");
        else setActiveLang("Frencais");
    };

    return (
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
                        <img
                            src={linkedin}
                            alt="LinkedIn logo"
                            className="h-8 w-8"
                        />

                        <img
                            src={instagram}
                            alt="Instagram logo"
                            className="h-8 w-8"
                        />

                        <img
                            src={twitter}
                            alt="Twitter logo"
                            className="h-8 w-8"
                        />

                        <img
                            src={youtube}
                            alt="Youtube logo"
                            className="h-8 w-8"
                        />
                    </div>
                </div>
            </div>

            <FooterLogo />
        </div>
    );
};