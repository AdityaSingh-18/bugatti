import {
    CircleCheck,
    FilePenLine,
    Link2,
    Pencil,
} from "lucide-react";

import { BannerMediaPreview } from "./BannerMediaPreview";
import { FeatureActionsMenu } from "./FeatureActionsMenu";

import type { AdminFeature } from "../../../types/banner";

type Props = {
    feature: AdminFeature;
    totalFeatures: number;
    publishedCount: number;
    disabled: boolean;
    onEdit: (feature: AdminFeature) => void;
    onToggle: () => void;
    onDuplicate: () => void;
    onDelete: () => void;
};

export const FeatureBannerCard = ({
    feature,
    totalFeatures,
    publishedCount,
    disabled,
    onEdit,
    onToggle,
    onDuplicate,
    onDelete,
}: Props) => {
    return (
        <article className="flex min-w-0 flex-col rounded-2xl border border-admin-border bg-admin-card 
            shadow-admin-card transition-all duration-300 hover:border-admin-primary/25 hover:shadow-md"
        >
            {/* Media Preview */}
            <div className="relative aspect-video overflow-hidden rounded-t-2xl">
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

                {/* Card Actions */}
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

                        <div className="flex shrink-0 items-center gap-2">
                            <button
                                type="button"
                                disabled={disabled}
                                onClick={() => onEdit(feature)}
                                aria-label={`Edit ${feature.title}`}
                                title="Edit feature"
                                className="flex size-9 cursor-pointer items-center
                                    justify-center rounded-lg border
                                    border-admin-border text-admin-muted
                                    transition-colors duration-200
                                    enabled:hover:bg-admin-primary-light
                                    enabled:hover:text-admin-primary
                                    disabled:cursor-wait disabled:opacity-50"
                            >
                                <Pencil size={16} strokeWidth={1.7} />
                            </button>

                            <FeatureActionsMenu
                                feature={feature}
                                totalFeatures={totalFeatures}
                                publishedCount={publishedCount}
                                disabled={disabled}
                                onToggle={onToggle}
                                onDuplicate={onDuplicate}
                                onDelete={onDelete}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </article>
    );
};
