import {
    CircleCheck,
    Link2,
    LockKeyhole,
    PanelTop,
    Video,
} from "lucide-react";

import { BannerMediaPreview } from "./BannerMediaPreview";

import type { AdminHero } from "../../../types/banner";

type Props = {
    hero: AdminHero | null;
};

export const HeroBannerCard = ({ hero }: Props) => {
    if (!hero) {
        return (
            <div className="overflow-hidden rounded-2xl border border-admin-border bg-admin-card shadow-admin-card">
                <div className="grid @3xl:grid-cols-[1.3fr_1fr]">
                    <div className="relative flex min-h-56 items-center justify-center
                        overflow-hidden bg-admin-sidebar @3xl:min-h-72"
                    >
                        <div className="absolute inset-5 rounded-xl border border-dashed border-admin-primary/20" />

                        <div className="relative flex flex-col items-center gap-3">
                            <div className="flex size-16 items-center justify-center
                                rounded-2xl border border-admin-border bg-admin-card
                                text-admin-primary shadow-sm"
                            >
                                <PanelTop size={29} strokeWidth={1.4} />
                            </div>

                            <span className="text-xs font-medium text-admin-muted">
                                Hero preview
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col justify-center p-6 sm:p-8">
                        <div className="flex items-center gap-2 self-start rounded-full
                            bg-admin-peach px-3 py-1.5 text-xs font-medium text-[#92633D]"
                        >
                            <span className="size-1.5 rounded-full bg-current" />
                            Setup required
                        </div>

                        <h3 className="mt-5 text-xl font-semibold tracking-tight text-admin-text">
                            Set up your Hero Section
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-admin-muted">
                            Add the background video, model logo and introductory
                            content visitors see when they open your homepage.
                        </p>

                        <div className="mt-6 flex items-center gap-2 text-xs font-medium text-admin-muted">
                            <LockKeyhole size={15} strokeWidth={1.7} />
                            Required homepage section
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <article className="overflow-hidden rounded-2xl border border-admin-border bg-admin-card shadow-admin-card">
            <div className="grid @3xl:grid-cols-[1.3fr_1fr]">
                {/* Media Preview */}
                <div className="relative min-h-60 @3xl:min-h-80">
                    <div className="absolute inset-0">
                        <BannerMediaPreview
                            key={`${hero.video}-${hero.logo}`}
                            video={hero.video}
                            logo={hero.logo}
                            logoAlt={hero.logoAlt}
                            variant="hero"
                        />
                    </div>

                    <div className="absolute left-4 top-4 flex items-center gap-2
                        rounded-full border border-white/15 bg-black/30 px-3 py-1.5
                        text-xs font-medium text-white backdrop-blur-md"
                    >
                        <Video size={14} strokeWidth={1.7} />
                        Main banner
                    </div>
                </div>

                {/* Banner Details */}
                <div className="flex min-w-0 flex-col justify-between gap-6 p-6 sm:p-8">
                    <div>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <span className="inline-flex items-center gap-1.5 rounded-full
                                bg-admin-success/10 px-3 py-1.5 text-xs font-medium
                                text-admin-success"
                            >
                                <CircleCheck size={14} strokeWidth={1.8} />
                                Published
                            </span>

                            <span className="flex items-center gap-1.5 text-xs font-medium text-admin-muted">
                                <LockKeyhole size={13} strokeWidth={1.7} />
                                Required
                            </span>
                        </div>

                        <h3 className="mt-5 wrap-anywhere text-2xl font-semibold tracking-tight text-admin-text">
                            {hero.title}
                        </h3>

                        <p className="mt-2 line-clamp-3 text-sm leading-6 text-admin-muted">
                            {hero.subtitle}
                        </p>

                        <div className="mt-5 rounded-xl border border-admin-border bg-admin-bg/70 p-4">
                            <div className="flex items-center gap-2 text-xs font-medium text-admin-muted">
                                <Link2 size={15} strokeWidth={1.7} />
                                Call to action
                            </div>

                            <p className="mt-2 wrap-anywhere text-sm font-medium text-admin-text">
                                {hero.buttonText}
                            </p>

                            <p className="mt-1 truncate text-xs text-admin-muted">
                                {hero.buttonUrl || "No destination configured"}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-admin-border pt-4">
                        <p className="text-xs text-admin-muted">
                            Updated{" "}
                            {new Date(hero.updatedAt).toLocaleDateString(
                                "en-GB",
                                {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                }
                            )}
                        </p>
                    </div>
                </div>
            </div>
        </article>
    );
};
