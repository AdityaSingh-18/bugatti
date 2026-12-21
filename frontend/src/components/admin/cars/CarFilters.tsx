import { useRef } from "react";
import { ChevronDown, Images, LayoutGrid, List, Search, X } from "lucide-react";

export type CarFilterState = {
    search: string;
    status: "all" | "published" | "draft";
    media: "all" | "video" | "image";
};

type Props = {
    filters: CarFilterState;
    counts: Record<CarFilterState["status"], number>;
    onChange: (filters: CarFilterState) => void;
    view: "list" | "grid";
    onViewChange: (view: "list" | "grid") => void;
};

const statuses = [
    { value: "all", label: "All" },
    { value: "published", label: "Published" },
    { value: "draft", label: "Drafts" },
] as const;

const views = [
    { value: "list", label: "List view", icon: List },
    { value: "grid", label: "Gallery view", icon: LayoutGrid },
] as const;

const focus = "focus-visible:outline-2 focus-visible:outline-admin-primary focus-visible:outline-offset-2";

export const CarFilters = ({ filters, counts, onChange, view, onViewChange }: Props) => {
    const searchInput = useRef<HTMLInputElement>(null);

    return (
        <div className="flex flex-col gap-4 border-b border-admin-border p-4 @xl:p-6
            @xl:py-5 @[56rem]:flex-row @[56rem]:items-center @[56rem]:justify-between">
            <div role="group" aria-label="Publication status"
                className="flex w-full flex-wrap items-center gap-1 rounded-xl bg-admin-sidebar p-1
                    @sm:w-fit @[56rem]:shrink-0">
                {statuses.map(({ value, label }) => {
                    const active = filters.status === value;

                    return (
                        <button
                            key={value}
                            type="button"
                            aria-pressed={active}
                            onClick={() => onChange({ ...filters, status: value })}
                            className={`${focus} flex min-h-9 grow cursor-pointer items-center justify-center
                                gap-1 rounded-lg px-1.5 text-xs font-medium motion-safe:transition-colors
                                @sm:gap-2 @sm:px-3 @sm:text-[13px] ${active
                                    ? "bg-admin-primary text-white shadow-sm"
                                    : "text-admin-muted hover:bg-admin-card hover:text-admin-text"}`}
                        >
                            {label}
                            <span className={`min-w-4 rounded-md px-1 text-[11px] leading-5 tabular-nums
                                ${active ? "bg-white/15 text-white" : "bg-admin-card text-admin-text"}`}>
                                {counts[value]}
                            </span>
                        </button>
                    );
                })}
            </div>

            <div className="flex min-w-0 flex-wrap items-center gap-2.5 @xl:flex-nowrap @[56rem]:flex-1
                @[56rem]:justify-end">
                <div className="relative w-full min-w-0 @xl:flex-1 @[56rem]:max-w-72">
                    <Search size={17} aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-admin-muted" />
                    <input
                        ref={searchInput}
                        type="text"
                        aria-label="Search models and descriptions"
                        placeholder="Search models..."
                        value={filters.search}
                        onChange={(event) => onChange({ ...filters, search: event.target.value })}
                        className="h-11 w-full rounded-xl border border-admin-border bg-admin-card pr-10
                            pl-10 text-base text-admin-text placeholder:text-admin-muted outline-none
                            focus:border-admin-primary focus:ring-3 focus:ring-admin-primary/10 @xl:text-sm"
                    />
                    {filters.search && (
                        <button
                            type="button"
                            aria-label="Clear search"
                            onClick={() => {
                                searchInput.current?.focus();
                                onChange({ ...filters, search: "" });
                            }}
                            className={`${focus} absolute inset-y-1 right-1 grid w-9 cursor-pointer
                                place-items-center rounded-lg text-admin-muted hover:bg-admin-bg`}
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>

                <div className="relative grow @xl:grow-0">
                    <Images size={16} aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-admin-muted" />
                    <select
                        aria-label="Filter by media"
                        value={filters.media}
                        onChange={(event) => onChange({
                            ...filters,
                            media: event.target.value as CarFilterState["media"],
                        })}
                        className={`${focus} h-11 w-full cursor-pointer appearance-none rounded-xl border
                            pr-8 pl-9 text-[13px] font-medium text-admin-primary hover:border-admin-primary/50
                            ${filters.media === "all" ? "border-admin-border bg-admin-card"
                                : "border-admin-primary/30 bg-admin-primary-light"}`}
                    >
                        <option value="all">All media</option>
                        <option value="video">With video</option>
                        <option value="image">Image only</option>
                    </select>
                    <ChevronDown size={15} aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-admin-muted" />
                </div>

                <div role="group" aria-label="Collection layout"
                    className="flex h-11 shrink-0 gap-1 rounded-xl border border-admin-border p-1">
                    {views.map(({ value, label, icon: Icon }) => (
                        <button
                            key={value}
                            type="button"
                            title={label}
                            aria-label={label}
                            aria-pressed={view === value}
                            onClick={() => onViewChange(value)}
                            className={`${focus} grid w-9 cursor-pointer place-items-center rounded-lg
                                motion-safe:transition-colors ${view === value
                                    ? "bg-admin-primary-light text-admin-primary"
                                    : "text-admin-muted hover:bg-admin-bg"}`}
                        >
                            <Icon size={17} strokeWidth={1.8} />
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};
