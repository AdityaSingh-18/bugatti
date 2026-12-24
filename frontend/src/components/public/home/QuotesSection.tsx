import { Typewriter } from "react-simple-typewriter";

import RevealSection from "../../animations/RevealSection";

import { usePublicQuotes } from "../../../hooks/usePublicQuotes";

export const QuotesSection = () => {
    const {
        words,
        isLoading,
        error,
        refetch,
    } = usePublicQuotes();

    // Reserve section height while loading
    if (isLoading) {
        return (
            <div
                aria-hidden="true"
                className="mx-auto h-80 max-w-7xl"
            />
        );
    }

    // Handle loading failure
    if (error) {
        return (
            <div className="mx-auto flex h-80 max-w-7xl items-center justify-center px-4">
                <button
                    type="button"
                    onClick={refetch}
                    className="cursor-pointer font-[Barlow_Condensed] text-xs uppercase tracking-[2.5px]
                        text-white/60 underline underline-offset-6 transition-colors duration-300 hover:text-white"
                >
                    Retry loading quotes
                </button>
            </div>
        );
    }

    // Hide section when no quotes are available
    if (words.length === 0) {
        return null;
    }

    return (
        <RevealSection className="font-[Dancing_Script] max-w-7xl h-80 flex items-center justify-start text-center
            mx-auto px-4 uppercase font-bold text-4xl lg:text-6xl">
            <Typewriter
                words={words}
                loop
                typeSpeed={50}
                deleteSpeed={30}
                delaySpeed={2500}
            />
        </RevealSection>
    );
};
