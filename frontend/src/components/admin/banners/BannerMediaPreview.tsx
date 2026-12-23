import { useRef, useState } from "react";

import {
    Play,
    Pause,
    VideoOff,
} from "lucide-react";

type Props = {
    video: string;
    logo: string;
    logoAlt: string;
    variant: "hero" | "feature";
};

export const BannerMediaPreview = ({
    video,
    logo,
    logoAlt,
    variant,
}: Props) => {
    const videoRef = useRef<HTMLVideoElement>(null);

    const [isPlaying, setIsPlaying] = useState(false);
    const [hasError, setHasError] = useState(false);

    const isHero = variant === "hero";

    const togglePlayback = async () => {
        const player = videoRef.current;

        if (!player)  return;

        try {
            if (player.paused) {
                await player.play();
            } else {
                player.pause();
            }
        } catch {
            setHasError(true);
        }
    };

    return (
        <div className="group relative isolate h-full w-full overflow-hidden bg-[#182426]">
            {!hasError && (
                <video
                    ref={videoRef}
                    src={video}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onError={() => setHasError(true)}
                    className="absolute inset-0 h-full w-full object-cover
                        transition-transform duration-700 ease-out
                        motion-safe:group-hover:scale-105"
                />
            )}

            <div className="absolute inset-0 bg-black/20 pointer-events-none" />

            <div className="absolute inset-0 bg-linear-to-t from-black/50
                via-transparent to-black/10 pointer-events-none"
            />

            {!hasError ? (
                <>
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-6" >
                        <img
                            src={logo}
                            alt={logoAlt}
                            className={`object-contain invert ${
                                isHero
                                    ? "max-h-28 w-3/5 max-w-80"
                                    : "max-h-20 w-3/5 max-w-48"
                            }`}
                        />
                    </div>

                    <button
                        type="button"
                        onClick={togglePlayback}
                        aria-label={
                            isPlaying
                                ? `Pause ${logoAlt} preview`
                                : `Play ${logoAlt} preview`
                        }
                        className="absolute bottom-4 right-4 flex size-10 cursor-pointer
                            items-center justify-center rounded-full border border-white/25
                            bg-black/30 text-white backdrop-blur-md
                            transition-all duration-200 hover:bg-white hover:text-admin-primary
                            focus-visible:outline-2 focus-visible:outline-offset-2
                            focus-visible:outline-white"
                    >
                        {isPlaying ? (
                            <Pause
                                size={16}
                                strokeWidth={1.8}
                                fill="currentColor"
                            />
                        ) : (
                            <Play
                                size={16}
                                strokeWidth={1.8}
                                fill="currentColor"
                                className="ml-0.5"
                            />
                        )}
                    </button>
                </>
            ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/75" >
                    <VideoOff size={28} strokeWidth={1.5} />

                    <span className="text-xs font-medium">
                        Video preview unavailable
                    </span>
                </div>
            )}
        </div>
    );
};
