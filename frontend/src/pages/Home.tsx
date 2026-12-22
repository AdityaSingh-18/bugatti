import { HeroSection } from "../components/public/home/HeroSection";
import { SolitaireSection } from "../components/public/home/SolitaireSection";
import { LaMaisonSection } from "../components/public/home/LaMaisonSection";
import { QuotesSection } from "../components/public/home/QuotesSection";
import { CarsSection } from "../components/public/home/CarsSection";
import { SurMesureSection } from "../components/public/home/SurMesureSection";
import { LivePostsSection } from "../components/public/home/LivePostsSection";

import { Footer } from "../components/public/Footer";

export const Home = () => {
    return (
        <div className="bg-black text-white">
            <HeroSection />
            <SolitaireSection />
            <LaMaisonSection />
            <QuotesSection />
            <CarsSection />
            <SurMesureSection />
            <LivePostsSection />
            <Footer />
        </div>
    );
};
