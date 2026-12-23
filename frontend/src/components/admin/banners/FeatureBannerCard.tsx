import {
    CircleCheck,
    FilePenLine,
    Link2,
    Pencil,
} from "lucide-react";

import { BannerMediaPreview } from "./BannerMediaPreview";

import type { AdminFeature } from "../../../types/banner";

type Props = {
    feature: AdminFeature;
    onEdit: (feature: AdminFeature) => void;
};

export const FeatureBannerCard = ({
    feature,
    onEdit,
}: Props) => {
    return (
        <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-admin-border 
            bg-admin-card shadow-admin-card transition-all duration-300 hover:border-admin-primary/25 hover:shadow-md"
        >
            {/* Media Preview */}
            <div className="relative aspect-video overflow-hidden">
                <BannerMediaPreview
                    key={`${feature.video}-${feature.logo}`}
                    video={feature.video}
                    logo={feature.logo}
                    logoAlt={feature.logoAlt}
                    variant="feature"
                />

                <span className="absolute left-4 top-4 flex size-8 items-center
                    justify-center rounded-lg border border-white/15 bg-black/35
                    text-xs font-semibold tabular-nums text-white backdrop-blur-md"
                >
                    {String(feature.displayOrder).padStart(2, "0")}
                </span>
            </div>

            {/* Feature Details */}
            <div className="flex flex-1 flex-col p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium 
                            ${feature.isPublished
                                ? "bg-admin-success/10 text-admin-success"
                                : "bg-admin-warning/10 text-[#89602D]"
                            }`}
                    >
                        {feature.isPublished ? (
                            <CircleCheck size={13} strokeWidth={1.8} />
                        ) : (
                            <FilePenLine size={13} strokeWidth={1.8} />
                        )}
                        {feature.isPublished ? "Published" : "Draft"}
                    </span>

                    <span className="text-xs text-admin-muted">
                        {new Date(feature.updatedAt).toLocaleDateString(
                            "en-GB",
                            {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                            }
                        )}
                    </span>
                </div>

                <h3 className="mt-4 truncate text-lg font-semibold tracking-tight text-admin-text">
                    {feature.title}
                </h3>

                <p className="mt-1.5 line-clamp-2 min-h-11 text-sm leading-[22px] text-admin-muted">
                    {feature.subtitle}
                </p>

                <div className="mt-auto pt-5">
                    <div className="flex min-w-0 items-center justify-between gap-3 border-t border-admin-border pt-4">
                        <div className="flex min-w-0 items-center gap-2">
                            <Link2
                                size={16}
                                strokeWidth={1.7}
                                className="shrink-0 text-admin-muted"
                            />

                            <span className="truncate text-[13px] font-medium text-admin-primary">
                                {feature.buttonText}
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={() => onEdit(feature)}
                            aria-label={`Edit ${feature.title}`}
                            title="Edit feature"
                            className="flex size-9 shrink-0 cursor-pointer
                                items-center justify-center rounded-lg
                                border border-admin-border text-admin-muted
                                transition-colors duration-200
                                hover:bg-admin-primary-light hover:text-admin-primary"
                        >
                            <Pencil size={16} strokeWidth={1.7} />
                        </button>
                    </div>
                </div>
            </div>
        </article>
    );
};
