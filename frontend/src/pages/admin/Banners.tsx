import {
    AlertCircle,
    ArrowUpRight,
    Layers3,
    PanelTop,
    RefreshCw,
} from "lucide-react";

import {
    motion,
    useReducedMotion,
} from "framer-motion";

import {
    HeroBannerCard,
} from "../../components/admin/banners/HeroBannerCard";

import {
    FeatureBannerCard,
} from "../../components/admin/banners/FeatureBannerCard";

import {
    useAdminBanners,
} from "../../hooks/useAdminBanners";

type ErrorStateProps = {
    message: string;
    onRetry: () => void;
};

const ErrorState = ({
    message,
    onRetry,
}: ErrorStateProps) => {
    return (
        <div className="flex min-h-60 flex-col items-center justify-center rounded-2xl border border-admin-border 
            bg-admin-card px-6 py-10 text-center shadow-admin-card"
        >
            <div className="flex size-12 items-center justify-center rounded-2xl bg-admin-rose text-admin-danger">
                <AlertCircle size={23} strokeWidth={1.7} />
            </div>

            <h3 className="mt-4 text-base font-semibold text-admin-text">
                Unable to load content
            </h3>

            <p className="mt-1.5 max-w-sm text-sm leading-6 text-admin-muted">
                {message}
            </p>

            <button
                type="button"
                onClick={onRetry}
                className="mt-5 inline-flex h-10 cursor-pointer items-center
                    justify-center gap-2 rounded-xl border border-admin-border
                    bg-admin-card px-4 text-sm font-medium text-admin-primary
                    transition-colors duration-200 hover:bg-admin-primary-light"
            >
                <RefreshCw size={15} strokeWidth={1.8} />
                Try again
            </button>
        </div>
    );
};

const HeroSkeleton = () => {
    return (
        <div
            role="status"
            aria-label="Loading Hero Section"
            className="grid overflow-hidden rounded-2xl border border-admin-border
                bg-admin-card shadow-admin-card @3xl:grid-cols-[1.3fr_1fr]"
        >
            <div className="min-h-56 bg-admin-sidebar motion-safe:animate-pulse @3xl:min-h-80" />

            <div className="flex flex-col justify-center gap-5 p-8 motion-safe:animate-pulse">
                <div className="h-6 w-24 rounded-full bg-admin-sidebar" />

                <div className="h-7 w-3/5 rounded-lg bg-admin-sidebar" />

                <div className="space-y-2">
                    <div className="h-3.5 w-full rounded bg-admin-sidebar" />
                    <div className="h-3.5 w-4/5 rounded bg-admin-sidebar" />
                </div>

                <div className="h-20 rounded-xl bg-admin-sidebar" />
            </div>
        </div>
    );
};

const FeatureSkeleton = () => {
    return (
        <div
            role="status"
            aria-label="Loading Feature Sections"
            className="grid grid-cols-1 gap-5 @2xl:grid-cols-2 @5xl:grid-cols-3"
        >
            {Array.from({ length: 3 }).map((_, index) => (
                <div
                    key={index}
                    className="overflow-hidden rounded-2xl border border-admin-border
                        bg-admin-card shadow-admin-card motion-safe:animate-pulse"
                >
                    <div className="aspect-video bg-admin-sidebar" />

                    <div className="space-y-4 p-5">
                        <div className="h-5 w-20 rounded-full bg-admin-sidebar" />

                        <div className="h-6 w-3/5 rounded-lg bg-admin-sidebar" />

                        <div className="h-3.5 w-full rounded bg-admin-sidebar" />

                        <div className="h-3.5 w-3/4 rounded bg-admin-sidebar" />
                    </div>
                </div>
            ))}
        </div>
    );
};

const EmptyFeatures = () => {
    return (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed 
            border-admin-primary/20 bg-admin-card px-6 py-12 text-center"
        >
            <div className="flex size-14 items-center justify-center rounded-2xl bg-admin-primary-light text-admin-primary">
                <Layers3 size={25} strokeWidth={1.6} />
            </div>

            <h3 className="mt-5 text-lg font-semibold tracking-tight text-admin-text">
                No Feature Sections yet
            </h3>

            <p className="mt-2 max-w-md text-sm leading-6 text-admin-muted">
                Showcase a special model, limited edition or brand campaign below your Hero Section.
            </p>

            <p className="mt-4 text-xs font-medium text-admin-muted">
                1 required · Up to 3 sections
            </p>
        </div>
    );
};

export const Banners = () => {
    const reduceMotion = useReducedMotion();

    const {
        hero,
        features,
        refreshAll,
        isRefreshing,
    } = useAdminBanners();

    const publishedCount = features.data.filter(
        (feature) => feature.isPublished
    ).length;

    return (
        <div className="@container px-4 py-4 pb-10 sm:px-6 md:px-8">
            {/* Page Header */}
            <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-admin-text sm:text-3xl">
                        Banner Sections
                    </h1>

                    <p className="mt-2 text-sm text-admin-muted">
                        Manage the opening visuals and featured content on your homepage.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        onClick={refreshAll}
                        disabled={isRefreshing}
                        aria-label="Refresh banners"
                        title="Refresh banners"
                        className="flex size-11 cursor-pointer items-center
                            justify-center rounded-xl border border-admin-border
                            bg-admin-card text-admin-muted shadow-sm
                            transition-all duration-200
                            enabled:hover:border-admin-primary/25
                            enabled:hover:bg-admin-primary-light
                            enabled:hover:text-admin-primary
                            disabled:cursor-wait disabled:opacity-50
                            focus-visible:outline-2 focus-visible:outline-offset-2
                            focus-visible:outline-admin-primary"
                    >
                        <RefreshCw
                            size={18}
                            strokeWidth={1.7}
                            className={
                                isRefreshing
                                    ? "motion-safe:animate-spin"
                                    : ""
                            }
                        />
                    </button>

                    <a
                        href="/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex h-11 items-center
                            justify-center gap-2 rounded-xl
                            bg-admin-primary px-4 text-sm font-medium
                            text-white shadow-sm transition-colors
                            duration-200 hover:bg-admin-primary-hover
                            focus-visible:outline-2 focus-visible:outline-offset-2
                            focus-visible:outline-admin-primary"
                    >
                        View website

                        <ArrowUpRight
                            size={17}
                            strokeWidth={1.8}
                            className="transition-transform duration-200 motion-safe:group-hover:translate-x-0.5
                                motion-safe:group-hover:-translate-y-0.5"
                        />
                    </a>
                </div>
            </header>

            {/* Hero Section */}
            <motion.section
                initial={reduceMotion ? false : {
                    opacity: 0,
                    y: 10,
                }}
                animate={{
                    opacity: 1,
                    y: 0,
                }}
                transition={{
                    duration: 0.4,
                    ease: [0.22, 1, 0.36, 1],
                }}
                aria-labelledby="hero-section-heading"
                aria-busy={hero.isLoading}
            >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-admin-primary-light
                            text-admin-primary"
                        >
                            <PanelTop size={20} strokeWidth={1.7} />
                        </div>

                        <div>
                            <h2
                                id="hero-section-heading"
                                className="text-lg font-semibold tracking-tight text-admin-text"
                            >
                                Hero Section
                            </h2>

                            <p className="mt-0.5 text-xs text-admin-muted">
                                The first section visitors see.
                            </p>
                        </div>
                    </div>

                    <span className="rounded-full border border-admin-border bg-admin-card px-3 py-1.5 text-xs 
                        font-medium text-admin-muted"
                    >
                        Required
                    </span>
                </div>

                {hero.isLoading ? (
                    <HeroSkeleton />
                ) : hero.error ? (
                    <ErrorState
                        message={hero.error}
                        onRetry={hero.refetch}
                    />
                ) : (
                    <HeroBannerCard hero={hero.data} />
                )}
            </motion.section>

            {/* Feature Sections */}
            <motion.section
                initial={reduceMotion ? false : {
                    opacity: 0,
                    y: 10,
                }}
                animate={{
                    opacity: 1,
                    y: 0,
                }}
                transition={{
                    duration: 0.4,
                    delay: reduceMotion ? 0 : 0.1,
                    ease: [0.22, 1, 0.36, 1],
                }}
                aria-labelledby="feature-sections-heading"
                aria-busy={features.isLoading}
                className="mt-9"
            >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-admin-peach text-[#92633D]">
                            <Layers3 size={20} strokeWidth={1.7} />
                        </div>

                        <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                                <h2
                                    id="feature-sections-heading"
                                    className="text-lg font-semibold tracking-tight text-admin-text"
                                >
                                    Feature Sections
                                </h2>

                                {!features.isLoading && !features.error && (
                                    <span className="rounded-full bg-admin-sidebar px-2.5 py-1 text-[11px] 
                                        font-semibold tabular-nums text-admin-muted"
                                    >
                                        {features.data.length} / 3
                                    </span>
                                )}
                            </div>

                            <p className="mt-0.5 text-xs text-admin-muted">
                                Promotional sections displayed below the hero.
                            </p>
                        </div>
                    </div>

                    {!features.isLoading &&
                        !features.error &&
                        features.data.length > 0 && (
                            <div className="flex items-center gap-2 text-xs font-medium text-admin-muted">
                                <span className="size-1.5 rounded-full bg-admin-success" />

                                {publishedCount} published
                            </div>
                        )}
                </div>

                {features.isLoading ? (
                    <FeatureSkeleton />
                ) : features.error ? (
                    <ErrorState
                        message={features.error}
                        onRetry={features.refetch}
                    />
                ) : features.data.length === 0 ? (
                    <EmptyFeatures />
                ) : (
                    <div className="grid grid-cols-1 gap-5 @2xl:grid-cols-2 @5xl:grid-cols-3">
                        {features.data.map((feature) => (
                            <FeatureBannerCard
                                key={feature.id}
                                feature={feature}
                            />
                        ))}
                    </div>
                )}
            </motion.section>
        </div>
    );
};
