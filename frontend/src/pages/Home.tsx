import { HeroSection } from "../components/public/home/HeroSection";
import { FeatureSection } from "../components/public/home/FeatureSection";
import { BrandStorySection } from "../components/public/home/BrandStorySection";
import { QuotesSection } from "../components/public/home/QuotesSection";
import { CarsSection } from "../components/public/home/CarsSection";
import { SurMesureSection } from "../components/public/home/SurMesureSection";
import { LivePostsSection } from "../components/public/home/LivePostsSection";

import { Navbar } from "../components/public/Navbar";
import { Footer } from "../components/public/Footer";

import { usePublicBanners } from "../hooks/usePublicBanners";

export const Home = () => {
    const { hero, features } = usePublicBanners();

    return (
        <div className="bg-black text-white">
            {/* Hero Section */}
            {hero.isLoading ? (
                <div
                    aria-busy="true"
                    aria-label="Loading hero section"
                    className="min-h-screen bg-black"
                >
                    <Navbar />
                </div>
            ) : hero.error ? (
                <div className="bg-black">
                    <Navbar />

                    <div className="flex flex-col items-center justify-center gap-5 py-24">
                        <p className="hero-subtitle text-white/70">
                            Unable to load this section
                        </p>

                        <button
                            type="button"
                            onClick={hero.refetch}
                            className="btn-outline"
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            ) : hero.data ? (
                <HeroSection hero={hero.data} />
            ) : (
                <Navbar />
            )}

            {/* Feature Sections */}
            {features.isLoading ? (
                <div
                    aria-busy="true"
                    aria-label="Loading feature sections"
                    className="min-h-screen bg-black"
                />
            ) : features.error ? (
                <div className="flex flex-col items-center justify-center gap-5 py-24">
                    <p className="hero-subtitle text-white/70">
                        Unable to load this section
                    </p>

                    <button
                        type="button"
                        onClick={features.refetch}
                        className="btn-outline"
                    >
                        Try Again
                    </button>
                </div>
            ) : (
                features.data.map((feature) => (
                    <FeatureSection
                        key={feature.id}
                        feature={feature}
                    />
                ))
            )}

            <BrandStorySection />
            <QuotesSection />
            <CarsSection />
            <SurMesureSection />
            <LivePostsSection />
            <Footer />
        </div>
    );
};
