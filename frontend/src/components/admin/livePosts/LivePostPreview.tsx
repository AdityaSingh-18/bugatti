import {
    Eye,
    Heart,
    ImageOff,
    ImagePlus,
    MessageCircle,
} from "lucide-react";

import { formatEngagement } from "../../../lib/formatEngagement";

type Props = {
    image: string | null;
    imageAlt: string;
    likeCount: number;
    commentCount: number;
    imageFailed: boolean;
    onImageLoad: () => void;
    onImageError: () => void;
};

export const LivePostPreview = ({
    image,
    imageAlt,
    likeCount,
    commentCount,
    imageFailed,
    onImageLoad,
    onImageError,
}: Props) => {
    return (
        <div className="space-y-4">
            {/* Preview heading */}
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <Eye
                        size={17}
                        strokeWidth={1.7}
                        className="text-admin-primary"
                    />

                    <h3 className="text-sm font-semibold text-admin-text">
                        Live preview
                    </h3>
                </div>

                <span className="rounded-full border border-admin-border bg-admin-card px-3 py-1.5 text-[11px]
                    font-medium text-admin-muted"
                >
                    Bugatti Live
                </span>
            </div>

            {/* Homepage card preview */}
            <div className="overflow-hidden rounded-2xl border border-admin-border bg-black p-3 shadow-admin-card">
                {image && !imageFailed ? (
                    <div className="relative overflow-hidden rounded-md">
                        <img
                            key={image}
                            src={image}
                            alt={imageAlt || "Live Post preview"}
                            onLoad={onImageLoad}
                            onError={onImageError}
                            className="max-h-[48dvh] w-full object-cover object-center"
                        />

                        <div className="absolute bottom-3 left-3 text-white">
                            <div className="flex items-center gap-2">
                                <div className="flex items-center gap-1">
                                    <Heart
                                        size={16}
                                        className="fill-white"
                                    />
                                    {formatEngagement(likeCount)}
                                </div>

                                <div className="flex items-center gap-1 text-sm">
                                    <MessageCircle
                                        size={16}
                                        className="fill-white"
                                    />
                                    {formatEngagement(commentCount)}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex min-h-72 flex-col items-center justify-center gap-4 rounded-xl bg-zinc-950
                        px-5 text-center sm:min-h-80"
                    >
                        <div className="flex size-14 items-center justify-center rounded-2xl border
                            border-white/10 bg-white/5 text-white/60"
                        >
                            {imageFailed ? (
                                <ImageOff size={25} strokeWidth={1.5} />
                            ) : (
                                <ImagePlus size={25} strokeWidth={1.5} />
                            )}
                        </div>

                        <div>
                            <p className="text-sm font-medium text-white/80">
                                {imageFailed
                                    ? "Unable to preview image"
                                    : "Your post preview"}
                            </p>

                            <p className="mt-1.5 text-xs leading-5 text-white/40">
                                {imageFailed
                                    ? "Choose another image to continue."
                                    : "Upload an image to preview your post."}
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Engagement summary */}
            <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-3 rounded-xl border border-admin-border bg-admin-card p-3.5">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-admin-rose text-[#A15F58]">
                        <Heart size={17} strokeWidth={1.7} />
                    </div>

                    <div className="min-w-0">
                        <p className="text-[11px] font-medium text-admin-muted">
                            Likes
                        </p>

                        <p className="mt-0.5 text-base font-semibold tabular-nums text-admin-text">
                            {formatEngagement(likeCount)}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-admin-border bg-admin-card p-3.5">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-admin-primary-light
                        text-admin-primary"
                    >
                        <MessageCircle size={17} strokeWidth={1.7} />
                    </div>

                    <div className="min-w-0">
                        <p className="text-[11px] font-medium text-admin-muted">
                            Comments
                        </p>

                        <p className="mt-0.5 text-base font-semibold tabular-nums text-admin-text">
                            {formatEngagement(commentCount)}
                        </p>
                    </div>
                </div>
            </div>

            <p className="text-xs leading-5 text-admin-muted">
                Engagement counts are automatically formatted for the homepage.
            </p>
        </div>
    );
};
