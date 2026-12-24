import { useRef } from "react";

import {
    Search,
    X,
} from "lucide-react";

import type {
    LivePostFilterState,
    LivePostStatus,
} from "../../../types/livePost";

type Props = {
    filters: LivePostFilterState;
    counts: Record<LivePostStatus, number>;
    onChange: (filters: LivePostFilterState) => void;
};

const statuses = [
    {
        value: "all",
        label: "All",
    },
    {
        value: "published",
        label: "Published",
    },
    {
        value: "draft",
        label: "Drafts",
    },
] as const;

export const LivePostFilters = ({
    filters,
    counts,
    onChange,
}: Props) => {
    const searchRef = useRef<HTMLInputElement>(null);

    return (
        <div className="flex flex-col gap-4 border-b border-admin-border p-4 @xl:px-6 @xl:py-5 @[48rem]:flex-row
            @[48rem]:items-center @[48rem]:justify-between"
        >
            {/* Publication filters */}
            <div
                role="group"
                aria-label="Post publication status"
                className="flex w-full flex-wrap items-center gap-1 rounded-xl bg-admin-sidebar p-1 @sm:w-fit"
            >
                {statuses.map(({ value, label }) => {
                    const active = filters.status === value;

                    return (
                        <button
                            key={value}
                            type="button"
                            aria-pressed={active}
                            onClick={() => onChange({
                                ...filters,
                                status: value,
                            })}
                            className={`flex min-h-9 grow cursor-pointer
                                items-center justify-center gap-1.5
                                rounded-lg px-2 text-xs font-medium
                                transition-colors duration-200
                                focus-visible:outline-2
                                focus-visible:outline-offset-2
                                focus-visible:outline-admin-primary
                                @sm:gap-2 @sm:px-3 @sm:text-[13px]
                                ${active
                                    ? "bg-admin-primary text-white shadow-sm"
                                    : "text-admin-muted hover:bg-admin-card hover:text-admin-text"
                                }`}
                        >
                            {label}

                            <span
                                className={`inline-flex min-w-5 items-center
                                    justify-center rounded-md px-1.5 py-0.5
                                    text-[11px] font-medium tabular-nums
                                    transition-colors duration-200
                                    ${active
                                        ? "bg-white/15 text-white"
                                        : "bg-admin-card text-admin-muted"
                                    }`}
                            >
                                {counts[value]}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Search */}
            <div className="relative w-full @[48rem]:max-w-72">
                <Search
                    size={17}
                    strokeWidth={1.7}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-admin-muted/70"
                />

                <input
                    ref={searchRef}
                    type="text"
                    value={filters.search}
                    onChange={(event) => onChange({
                        ...filters,
                        search: event.target.value,
                    })}
                    placeholder="Search posts..."
                    aria-label="Search posts by image description"
                    className="h-11 w-full rounded-xl border
                        border-admin-border bg-admin-card
                        px-10 text-sm text-admin-text outline-none
                        transition-all duration-200
                        placeholder:text-admin-muted/60
                        focus:border-admin-primary/50
                        focus:ring-3 focus:ring-admin-primary/10"
                />

                {filters.search && (
                    <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => {
                            onChange({
                                ...filters,
                                search: "",
                            });

                            searchRef.current?.focus();
                        }}
                        className="absolute top-1/2 right-2.5
                            flex size-7 -translate-y-1/2 cursor-pointer
                            items-center justify-center rounded-lg
                            text-admin-muted transition-colors
                            hover:bg-admin-sidebar hover:text-admin-text"
                    >
                        <X size={15} strokeWidth={1.8} />
                    </button>
                )}
            </div>
        </div>
    );
};
