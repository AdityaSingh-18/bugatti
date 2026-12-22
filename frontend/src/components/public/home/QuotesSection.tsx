import { Typewriter } from "react-simple-typewriter";

import RevealSection from "../../animations/RevealSection";

import { quotesData } from "../../../data/quotesData";

export const QuotesSection = () => {
    return (
        <RevealSection className="font-[Dancing_Script] max-w-7xl h-80 flex items-center justify-start text-center
            mx-auto px-4 uppercase font-bold text-4xl lg:text-6xl">

            <Typewriter
                words={quotesData}
                loop
                typeSpeed={50}
                deleteSpeed={30}
                delaySpeed={2500}
            />
        </RevealSection>
    );
};