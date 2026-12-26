import RevealSection from "../../animations/RevealSection";

import { usePublicBrandStories } from "../../../hooks/usePublicBrandStories";

export const BrandStorySection = () => {
    const {
        stories,
        isLoading,
        error,
        refetch,
    } = usePublicBrandStories();

    const linkClass = `font-[Barlow_Condensed] text-xs tracking-[2.5px] uppercase underline underline-offset-6`;

    if (!isLoading && !error && stories.length === 0) {
        return null;
    }

    return (
        <RevealSection className="max-w-7xl mx-auto py-14 px-4 sm:px-8 lg:px-4">
            <h1 className="font-[Barlow_Condensed] font-medium tracking-[2px] uppercase
                text-4xl xl:text-[64px] tracking-[1.5px] mb-12"
            >
                La Maison Bugatti
            </h1>

            {isLoading ? (
                // Loading skeleton
                <div
                    role="status"
                    aria-label="Loading Brand Stories"
                    className="grid lg:grid-cols-3 gap-12 lg:gap-8"
                >
                    {Array.from({ length: 3 }, (_, index) => (
                        <div
                            key={index}
                            className="flex flex-col gap-2 motion-safe:animate-pulse"
                        >
                            <div className="aspect-video w-full rounded-md bg-white/10 mb-1 lg:mb-2" />

                            <div className="h-8 w-2/3 rounded-sm bg-white/10" />

                            <div className="mt-2 h-3 w-24 rounded-sm bg-white/10" />
                        </div>
                    ))}
                </div>
            ) : error ? (
                // Error state
                <div
                    role="alert"
                    className="flex flex-col items-center justify-center gap-5 py-20"
                >
                    <p className="hero-subtitle text-center text-white/70">
                        Unable to load this section
                    </p>

                    <button
                        type="button"
                        onClick={refetch}
                        className="btn-outline"
                    >
                        Try Again
                    </button>
                </div>
            ) : (
                // Published Brand Stories
                <div className="grid lg:grid-cols-3 gap-12 lg:gap-8">
                    {stories.map((story) => (
                        <div
                            key={story.id}
                            className="flex flex-col gap-2 group"
                        >
                            <div className="w-full h-full rounded-md mb-1 lg:mb-2 overflow-hidden pointer-events-none">
                                <img
                                    src={story.image}
                                    alt={story.imageAlt}
                                    loading="lazy"
                                    decoding="async"
                                    className="aspect-video object-cover transition-transform duration-400 
                                        group-hover:scale-105"
                                />
                            </div>

                            <h2 className="font-[Barlow_Condensed] tracking-[2px] text-2xl lg:text-4xl uppercase font-medium">
                                {story.title}
                            </h2>

                            {story.buttonUrl ? (
                                <a
                                    href={story.buttonUrl}
                                    className={`${linkClass} w-fit`}
                                >
                                    {story.buttonText}
                                </a>
                            ) : (
                                <p className={linkClass}>
                                    {story.buttonText}
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </RevealSection>
    );
};
