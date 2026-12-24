import {
    Heart,
    LoaderCircle,
    MessageCircle,
} from "lucide-react";

import RevealSection from "../../animations/RevealSection";

import { usePublicLivePosts } from "../../../hooks/usePublicLivePosts";
import { formatEngagement } from "../../../lib/formatEngagement";

export const LivePostsSection = () => {
    const {
        posts,
        isLoading,
        isLoadingMore,
        hasMore,
        error,
        loadMore,
        retry,
    } = usePublicLivePosts();

    // Hide section when no published posts are available
    if (!isLoading && !error && posts.length === 0) {
        return null;
    }

    const buttonClass = `mt-10 text-sm text-center font-[Barlow_Condensed] tracking-[2px] border
        border-white uppercase px-6 py-2.5 cursor-pointer enabled:hover:text-black enabled:hover:bg-white
        rounded-3xl transition-colors duration-300 disabled:cursor-wait disabled:opacity-60`;

    return (
        <RevealSection className="max-w-7xl mx-auto pt-14 pb-50 px-4 sm:px-8 lg:px-4">
            <h1 className="font-[Barlow_Condensed] font-medium tracking-[2px] uppercase text-4xl xl:text-[64px] 
                tracking-[1.5px] mb-12"
            >
                Bugatti Live
            </h1>

            {/* Initial loading */}
            {isLoading && (
                <div
                    role="status"
                    aria-label="Loading Bugatti Live posts"
                    className="grid grid-cols-3 gap-3 lg:gap-6"
                >
                    {Array.from({ length: 6 }, (_, index) => (
                        <div
                            key={index}
                            className="aspect-square rounded-md bg-white/5 motion-safe:animate-pulse"
                        />
                    ))}
                </div>
            )}

            {/* Published posts */}
            {posts.length > 0 && (
                <div className="grid grid-cols-3 gap-3 lg:gap-6">
                    {posts.map((post) => {
                        return (
                            <div
                                key={post.id}
                                className="max-h-[64vh] relative overflow-hidden rounded-md"
                            >
                                <img
                                    src={post.image}
                                    alt={post.imageAlt}
                                    loading="lazy"
                                    decoding="async"
                                    className="w-full h-full object-cover object-center"
                                />

                                <div className="absolute bottom-3 left-3">
                                    <div className="flex items-center gap-2">
                                        <div className="flex items-center gap-1">
                                            <Heart
                                                size={16}
                                                className="fill-white"
                                            />
                                            {formatEngagement(post.likeCount)}
                                        </div>

                                        <div className="flex items-center gap-1 text-sm">
                                            <MessageCircle
                                                size={16}
                                                className="fill-white"
                                            />
                                            {formatEngagement(post.commentCount)}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Loading error */}
            {error && (
                <div className="flex flex-col items-center justify-center">
                    <p
                        role="alert"
                        className="mt-10 text-sm text-white/60"
                    >
                        Unable to load posts.
                    </p>

                    <button
                        type="button"
                        onClick={retry}
                        className={buttonClass}
                    >
                        <span className="font-semibold">
                            Try again
                        </span>
                    </button>
                </div>
            )}

            {/* Load more posts */}
            {!isLoading && !error && hasMore && (
                <div className="flex justify-center">
                    <button
                        type="button"
                        disabled={isLoadingMore}
                        onClick={loadMore}
                        className={buttonClass}
                    >
                        <span className="inline-flex items-center gap-2 font-semibold">
                            {isLoadingMore && (
                                <LoaderCircle
                                    size={15}
                                    className="motion-safe:animate-spin"
                                />
                            )}

                            {isLoadingMore
                                ? "Loading..."
                                : "Load more post"}
                        </span>
                    </button>
                </div>
            )}
        </RevealSection>
    );
};
