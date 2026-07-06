import { ShoppingBag } from "lucide-react";
import video1 from "../assets/video/video1.mp4";
import { bugatti } from "../assets/svg/bugatti";
import Veyron_FKP from "../assets/svg/Veyron_FKP.svg";

export const Home = () => {
    return (
        <>
            <div className="px-12 py-10 flex items-center justify-between gap-4 text-white bg-transparent">
                <button className="flex items-center justify-between gap-2 px-2 py-1 cursor-pointer 
                    uppercase rounded-sm focus:outline-none hover:bg-white/20"
                >
                    <div className="flex flex-col itemas-center justify-between gap-1.5">
                        <span className="w-5 h-[1px] bg-white"></span>
                        <span className="w-5 h-[1px] bg-white"></span>
                    </div>
                    <span className="font-[Barlow_Condensed] tracking-widest">
                        Menu 
                    </span>
                </button>
                <div className="cursor-pointer">
                    {bugatti}
                </div>
                <button className="flex items-center justify-between gap-2 px-2 py-1 cursor-pointer 
                    uppercase rounded-sm focus:outline-none hover:bg-white/20"
                >
                    <span className="font-[Barlow_Condensed] tracking-widest">
                        Store
                    </span>
                    <ShoppingBag size={18} />
                </button>
            </div>
            <div className="select-none invert w-2/3 md:w-1/2 max-w-xl mx-auto">
                <div className="pointer-events-none h-full w-full">
                    <img 
                        alt="Veyron_FKP_logo_ld-no-whitespace.svg" 
                        src={Veyron_FKP} 
                        className="h-full w-full object-contain" 
                    />
                </div>
            </div>
            <div className="mt-5 text-[17px] font-[Barlow_Condensed] text-white text-center tracking-[2.5px] uppercase">
                Honoring The Veyron and its Visionary Creator
            </div>
            <div className="flex justify-center">
                <button className="mt-5 text-sm text-center text-white font-[Barlow_Condensed] tracking-[2.5px] border border-white uppercase
                    px-6 py-2.5 cursor-pointer hover:text-black hover:bg-white rounded-3xl">
                    Witness the Legend
                </button>
            </div>

            <div className="absolute z-[-1] inset-0">
                <video src={video1} autoPlay loop muted playsInline 
                    className="pointer-events-none w-full h-full object-cover"
                />
            </div>
        </>
    )
};
