import { useRef, useState } from "react";

import {
    Image,
    Play,
    Pause,
    VideoOff,
} from "lucide-react";

type Props = {
    video?: string;
    logo?: string;
    logoAlt: string;
    subtitle: string;
    buttonText: string;
    onVideoError: () => void;
    onLogoError: () => void;
};

export const BannerFormPreview = ({
    video,
    logo,
    logoAlt,
    subtitle,
    buttonText,
    onVideoError,
    onLogoError,
}: Props) => {
    const videoRef = useRef<HTMLVideoElement>(null);

    const [isPlaying, setIsPlaying] = useState(false);
    const [videoError, setVideoError] = useState(false);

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
            setVideoError(true);
            onVideoError();
        }
    };

    return (
        <div className="relative isolate aspect-video w-full overflow-hidden rounded-2xl bg-[#182426]">
            {video && !videoError && (
                <video
                    ref={videoRef}
                    src={video}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onError={() => {
                        setVideoError(true);
                        onVideoError();
                    }}
                    className="absolute inset-0 h-full w-full object-cover"
                />
            )}

            <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/20 to-black/25" />

            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-8 text-center text-white">
                {logo ? (
                    <img
                        src={logo}
                        alt={logoAlt || "Banner logo"}
                        onError={onLogoError}
                        className="max-h-16 w-3/5 max-w-56 object-contain invert"
                    />
                ) : (
                    <div className="flex flex-col items-center gap-2 text-white/60">
                        <Image size={30} strokeWidth={1.4} />

                        <span className="text-xs">
                            Your logo will appear here
                        </span>
                    </div>
                )}

                {subtitle.trim() && (
                    <p className="line-clamp-2 max-w-full wrap-anywhere font-[Barlow_Condensed] text-xs uppercase
                        tracking-[1.5px] text-white/90 sm:text-sm"
                    >
                        {subtitle}
                    </p>
                )}

                {buttonText.trim() && (
                    <span className="max-w-full truncate rounded-full border border-white/80 px-4 py-1.5
                        font-[Barlow_Condensed] text-[10px] uppercase tracking-[1.5px]"
                    >
                        {buttonText}
                    </span>
                )}
            </div>

            {video && !videoError && (
                <button
                    type="button"
                    onClick={togglePlayback}
                    aria-label={isPlaying ? "Pause preview" : "Play preview"}
                    className="absolute right-3 bottom-3 flex size-9
                        cursor-pointer items-center justify-center
                        rounded-full border border-white/20 bg-black/30
                        text-white backdrop-blur-md transition-colors
                        hover:bg-white hover:text-admin-primary"
                >
                    {isPlaying ? (
                        <Pause size={15} fill="currentColor" />
                    ) : (
                        <Play size={15} fill="currentColor" />
                    )}
                </button>
            )}

            {videoError && (
                <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-xs text-white">
                    <VideoOff size={15} />

                    Preview unavailable
                </div>
            )}
        </div>
    );
};
