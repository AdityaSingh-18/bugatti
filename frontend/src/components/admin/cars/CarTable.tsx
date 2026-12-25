import {
    Car as CarIcon,
    Image,
    Pencil,
    SearchX,
    Trash2,
    Video,
} from "lucide-react";

import { useAuth } from "../../../hooks/useAuth";

import type { Car } from "../../../types/car";

type Props = {
    cars: Car[];
    onEdit: (car: Car) => void;
    onDelete: (car: Car) => void;
    onTogglePublish: (id: number) => void;
    view: "list" | "grid";
    hasFilters: boolean;
};

type StatusProps = {
    car: Car;
    onToggle: (id: number) => void;
};

const Status = ({ car, onToggle }: StatusProps) => {
    const { canManageContent } = useAuth();

    const action = car.isPublished ? "Unpublish" : "Publish";

    return (
        <button
            type="button"
            disabled={!canManageContent}
            onClick={() => onToggle(car.id)}
            aria-label={`${action} ${car.name}`}
            title={
                canManageContent
                    ? action
                    : "Changing publication status is disabled in demo mode"
            }
            className={`inline-flex min-h-8 cursor-pointer items-center
                justify-center gap-1.5 rounded-full border border-transparent
                px-3 py-1 text-xs font-medium whitespace-nowrap
                transition-colors duration-200
                focus-visible:outline-2 focus-visible:outline-offset-2
                focus-visible:outline-admin-primary
                disabled:cursor-not-allowed
                ${car.isPublished
                    ? `bg-admin-success/10 text-admin-success
                        enabled:hover:bg-admin-success/15
                        enabled:hover:border-admin-success/20`
                    : `bg-admin-peach text-admin-text
                        enabled:hover:border-admin-warning/30`
                }`}
        >
            <span
                className={`size-1.5 rounded-full
                    ${car.isPublished
                        ? "bg-admin-success"
                        : "bg-admin-warning"
                    }`}
            />
            {car.isPublished ? "Published" : "Draft"}
        </button>
    );
};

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

export const CarTable = ({
    cars,
    view,
    hasFilters,
    onEdit,
    onDelete,
    onTogglePublish,
}: Props) => {
    const { canManageContent } = useAuth();

    const actionButtons = (car: Car) => (
        <div className="inline-flex shrink-0 items-center gap-1">
            <button
                type="button"
                aria-label={`Edit ${car.name}`}
                title="Edit car"
                onClick={() => onEdit(car)}
                className="inline-grid size-9 cursor-pointer place-items-center
                    rounded-xl text-admin-muted transition-colors duration-200
                    hover:bg-admin-primary-light hover:text-admin-primary
                    focus-visible:outline-2 focus-visible:outline-offset-2
                    focus-visible:outline-admin-primary"
            >
                <Pencil size={16} strokeWidth={1.8} aria-hidden="true" />
            </button>

            <button
                type="button"
                disabled={!canManageContent}
                aria-label={`Delete ${car.name}`}
                title={
                    canManageContent
                        ? "Delete car"
                        : "Deleting cars is disabled in demo mode"
                }
                onClick={() => onDelete(car)}
                className="inline-grid size-9 cursor-pointer place-items-center
                    rounded-xl text-admin-muted transition-colors duration-200
                    enabled:hover:bg-admin-danger/10
                    enabled:hover:text-admin-danger
                    disabled:cursor-not-allowed disabled:opacity-35
                    focus-visible:outline-2 focus-visible:outline-offset-2
                    focus-visible:outline-admin-danger"
            >
                <Trash2
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                />
            </button>
        </div>
    );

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
                            <div className="ml-auto flex items-center gap-2">
                                <Status car={car} onToggle={onTogglePublish} />
                                {actionButtons(car)}
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        );
    }

    return (
        <>
            <table className="hidden w-full table-fixed text-left @[50rem]:table">
                <caption className="sr-only">Cars in homepage order</caption>
                <thead className="bg-admin-bg/75 text-[11px] tracking-[0.1em] text-admin-muted uppercase">
                    <tr>
                        <th scope="col" className="w-20 py-3 pl-6 font-semibold">Order</th>
                        <th scope="col" className="py-3 pr-4 font-semibold">Model</th>
                        <th scope="col" className="w-36 py-3 font-semibold">Media</th>
                        <th scope="col" className="w-36 py-3 pr-4 text-right font-semibold">Status</th>
                        <th scope="col" className="w-28 py-3 pr-6 text-right font-semibold">Actions</th>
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
                            <td className="py-4 pr-4 text-right"><Status car={car} onToggle={onTogglePublish} /></td>
                            <td className="pr-6 text-right">{actionButtons(car)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <ul className="divide-y divide-admin-border @[50rem]:hidden">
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
                            <div className="ml-auto flex items-center gap-2">
                                <Status car={car} onToggle={onTogglePublish} />
                                {actionButtons(car)}
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        </>
    );
};
