import { Eye } from "lucide-react";

import { useAuth } from "../../../hooks/useAuth";

export const DemoBanner = () => {
    const { isDemo } = useAuth();

    if (!isDemo)  return null;

    return (
        <div
            role="note"
            aria-label="Demo account restrictions"
            className="shrink-0 border-b border-[#92633D]/10 bg-admin-peach/60 px-4 py-2.5 sm:px-8"
        >
            <div className="flex items-start gap-2.5 sm:items-center">
                <Eye
                    size={17}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-[#92633D] sm:mt-0"
                />

                <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-2.5">
                    <span className="shrink-0 text-xs font-semibold text-[#80532F]">
                        Demo mode
                    </span>

                    <span
                        aria-hidden="true"
                        className="hidden h-3 w-px bg-[#92633D]/25 sm:block"
                    />

                    <p className="text-xs leading-relaxed text-[#80532F]">
                        Explore the dashboard and preview changes.
                        Saving and publishing are disabled.
                    </p>
                </div>
            </div>
        </div>
    );
};
