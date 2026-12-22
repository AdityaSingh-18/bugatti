import { ShoppingBag } from "lucide-react";

import { bugatti } from "../../assets/svgs/bugatti";

export const Navbar = () => {
    return (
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
    );
};
