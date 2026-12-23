import { useRef } from "react";

import {
    Search,
    X,
} from "lucide-react";

import type {
    BrandStoryFilterState,
    BrandStoryStatus,
} from "../../../types/brandStory";

type Props = {
    filters: BrandStoryFilterState;
    counts: Record<BrandStoryStatus, number>;
    onChange: (filters: BrandStoryFilterState) => void;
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

const focus = `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-primary`;

export const BrandStoryFilters = ({
    filters,
    counts,
    onChange,
}: Props) => {
    const searchInput = useRef<HTMLInputElement>(null);

    return (
        <div className="flex flex-col gap-4 border-b border-admin-border p-4 @xl:px-6 @xl:py-5 @[48rem]:flex-row
            @[48rem]:items-center @[48rem]:justify-between">

            {/* Status filters */}
            <div
                role="group"
                aria-label="Publication status"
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
                            className={`${focus} flex min-h-9 grow cursor-pointer
                                items-center justify-center gap-1 rounded-lg
                                px-1.5 text-xs font-medium transition-colors
                                duration-200 @sm:gap-2 @sm:px-3 @sm:text-[13px]
                                ${active
                                    ? "bg-admin-primary text-white shadow-sm"
                                    : "text-admin-muted hover:bg-admin-card hover:text-admin-text"
                                }`}
                        >
                            {label}

                            <span className={`min-w-5 rounded-md px-1.5 py-0.5 text-center text-[11px] font-medium tabular-nums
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
                    ref={searchInput}
                    type="text"
                    value={filters.search}
                    onChange={(event) => onChange({
                        ...filters,
                        search: event.target.value,
                    })}
                    placeholder="Search stories..."
                    aria-label="Search Brand Stories"
                    className="h-11 w-full rounded-xl border border-admin-border
                        bg-admin-card pr-10 pl-10 text-sm text-admin-text
                        placeholder:text-admin-muted/60 outline-none
                        transition-all duration-200
                        focus:border-admin-primary/40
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

                            searchInput.current?.focus();
                        }}
                        className={`${focus} absolute top-1/2 right-2.5
                            flex size-7 -translate-y-1/2 cursor-pointer
                            items-center justify-center rounded-lg
                            text-admin-muted transition-colors
                            hover:bg-admin-sidebar hover:text-admin-text`}
                    >
                        <X size={15} strokeWidth={1.8} />
                    </button>
                )}
            </div>
        </div>
    );
};
