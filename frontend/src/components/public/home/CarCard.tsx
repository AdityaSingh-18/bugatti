import type { Car } from "../../../types/car";

type Props = {
    car: Car;
};

export const CarCard = ({ car }: Props) => {
    return (
        <div className="relative group overflow-hidden w-full h-full rounded-md">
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
                    alt={car.name}
                    className="h-28 invert"
                />
            </div>

            <div className="absolute z-10 bottom-10 w-full flex flex-col items-center justify-center
                text-[13px] uppercase font-[Barlow_Condensed] tracking-[2px] underline underline-offset-5">
                Learn More
            </div>

            {car.video && (
                <video
                    src={car.video}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="object-cover w-full h-full absolute inset-0 opacity-0
                        group-hover:opacity-100 transition-all duration-600"
                />
            )}
        </div>
    );
};