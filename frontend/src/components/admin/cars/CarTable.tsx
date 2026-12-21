import { Car as CarIcon, Image, SearchX, Video } from "lucide-react";
import type { Car } from "../../../types/car";

type Props = {
    cars: Car[];
    view: "list" | "grid";
    hasFilters: boolean;
};

const Status = ({ car }: { car: Car }) => (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium
        ${car.isPublished ? "bg-admin-success/10 text-admin-success" : "bg-admin-peach text-admin-text"}`}>
        <span className={`size-1.5 rounded-full ${car.isPublished ? "bg-admin-success" : "bg-admin-warning"}`} />
        {car.isPublished ? "Published" : "Draft"}
    </span>
);

const Media = ({ car }: { car: Car }) => {
    const Icon = car.video ? Video : Image;

    return (
        <span className="inline-flex items-center gap-2 text-xs font-medium text-admin-muted">
            <Icon size={16} strokeWidth={1.7} aria-hidden="true" />
            {car.video ? "Image & video" : "Image only"}
        </span>
    );
};

const Model = ({ car }: { car: Car }) => (
    <div className="min-w-0 [overflow-wrap:anywhere]">
        <h3 className="text-sm leading-5 font-semibold text-admin-text @xl:text-[15px]">
            {car.name}
        </h3>
        <p className="mt-1 text-[13px] leading-5 text-admin-muted">{car.text}</p>
    </div>
);

const Thumbnail = ({ car, large = false }: { car: Car; large?: boolean }) => (
    <div className={`relative shrink-0 overflow-hidden bg-admin-sidebar ${large
        ? "aspect-video w-full" : "aspect-[3/2] w-20 rounded-lg @sm:w-24 @xl:w-28"}`}>
        <img
            src={car.img}
            alt={car.imgAlt}
            loading="lazy"
            className="size-full object-cover motion-safe:transition-transform motion-safe:duration-500
                motion-safe:group-hover:scale-[1.035]"
        />
        {large && (
            <span className="absolute top-3 left-3 rounded-md bg-black/65 px-2 py-1 text-xs font-medium
                text-white tabular-nums">
                <span className="sr-only">Position </span>
                {String(car.displayOrder).padStart(2, "0")}
            </span>
        )}
    </div>
);

export const CarTable = ({ cars, view, hasFilters }: Props) => {
    if (!cars.length) {
        const Icon = hasFilters ? SearchX : CarIcon;

        return (
            <div className="flex flex-col items-center px-5 py-16 text-center">
                <div className="mb-4 grid size-12 place-items-center rounded-2xl bg-admin-primary-light text-admin-primary">
                    <Icon size={23} strokeWidth={1.6} />
                </div>
                <h2 className="font-semibold text-admin-text">
                    {hasFilters ? "No matching cars" : "No cars yet"}
                </h2>
                <p className="mt-1 text-sm text-admin-muted">
                    {hasFilters ? "Try another model or clear the filters." : "Your collection will appear here."}
                </p>
            </div>
        );
    }

    if (view === "grid") {
        return (
            <ul className="grid gap-4 p-4 @xl:grid-cols-2 @xl:p-6 @[56rem]:grid-cols-3 @[76rem]:grid-cols-4">
                {cars.map((car) => (
                    <li key={car.id} className="group flex min-w-0 flex-col overflow-hidden rounded-xl
                        border border-admin-border transition-colors hover:border-admin-primary/30">
                        <Thumbnail car={car} large />
                        <div className="flex-1 p-4">
                            <Model car={car} />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t
                            border-admin-border px-4 py-3">
                            <Media car={car} />
                            <Status car={car} />
                        </div>
                    </li>
                ))}
            </ul>
        );
    }

    return (
        <>
            <table className="hidden w-full table-fixed text-left @[42rem]:table">
                <caption className="sr-only">Cars in homepage order</caption>
                <thead className="bg-admin-bg/75 text-[11px] tracking-[0.1em] text-admin-muted uppercase">
                    <tr>
                        <th scope="col" className="w-20 py-3 pl-6 font-semibold">Order</th>
                        <th scope="col" className="py-3 pr-4 font-semibold">Model</th>
                        <th scope="col" className="w-36 py-3 font-semibold">Media</th>
                        <th scope="col" className="w-36 py-3 pr-6 text-right font-semibold">Status</th>
                    </tr>
                </thead>
                <tbody>
                    {cars.map((car) => (
                        <tr key={car.id} className="group border-t border-admin-border transition-colors
                            hover:bg-admin-bg/60">
                            <td className="py-4 pl-6 text-[13px] font-medium text-admin-muted tabular-nums">
                                {String(car.displayOrder).padStart(2, "0")}
                            </td>
                            <td className="py-4 pr-5">
                                <div className="flex items-center gap-4">
                                    <Thumbnail car={car} />
                                    <Model car={car} />
                                </div>
                            </td>
                            <td className="py-4"><Media car={car} /></td>
                            <td className="py-4 pr-6 text-right"><Status car={car} /></td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <ul className="divide-y divide-admin-border @[42rem]:hidden">
                {cars.map((car) => (
                    <li key={car.id} className="group p-4 @xl:px-6">
                        <div className="flex items-start gap-3">
                            <Thumbnail car={car} />
                            <div className="min-w-0 flex-1">
                                <Model car={car} />
                            </div>
                            <span className="text-xs text-admin-muted tabular-nums">
                                <span className="sr-only">Position </span>
                                {String(car.displayOrder).padStart(2, "0")}
                            </span>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                            <Media car={car} />
                            <Status car={car} />
                        </div>
                    </li>
                ))}
            </ul>
        </>
    );
};
