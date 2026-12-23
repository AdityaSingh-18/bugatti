import { useRef } from "react";

import {
    Image,
    Video,
    Upload,
    Check,
    RotateCcw,
} from "lucide-react";

type Props = {
    kind: "video" | "logo";
    file?: File;
    hasExisting: boolean;
    error?: string;
    onChange: (file: File | undefined) => void;
};

export const BannerMediaField = ({
    kind,
    file,
    hasExisting,
    error,
    onChange,
}: Props) => {
    const inputRef = useRef<HTMLInputElement>(null);

    const isVideo = kind === "video";
    const Icon = isVideo ? Video : Image;

    const label = isVideo
        ? "Background video"
        : "Banner logo";

    const accept = isVideo
        ? "video/mp4,video/webm"
        : "image/svg+xml,image/avif,image/jpeg,image/png,image/webp";

    const formats = isVideo
        ? "MP4 or WebM · Max 4 MiB"
        : "SVG, AVIF, JPG, PNG or WebP";

    return (
        <div>
            <div className={`rounded-xl border bg-admin-card p-4 transition-colors duration-200 
                ${error
                    ? "border-admin-danger"
                    : "border-admin-border"
                }`}
            >
                <div className="flex items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl 
                        bg-admin-primary-light text-admin-primary"
                    >
                        <Icon size={19} strokeWidth={1.7} />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-admin-text">
                            {label}
                        </p>

                        <p className="mt-1 text-xs text-admin-muted">
                            {formats}
                        </p>
                    </div>

                    <input
                        ref={inputRef}
                        type="file"
                        accept={accept}
                        hidden
                        onChange={(event) => {
                            const selected = event.currentTarget.files?.[0];

                            event.currentTarget.value = "";

                            if (selected) {
                                onChange(selected);
                            }
                        }}
                    />

                    <button
                        type="button"
                        id={kind}
                        onClick={() => inputRef.current?.click()}
                        aria-label={`Choose ${label.toLowerCase()}`}
                        className="inline-flex h-9 shrink-0 cursor-pointer
                            items-center justify-center gap-2 rounded-lg
                            border border-admin-border bg-admin-card
                            px-3 text-xs font-medium text-admin-primary
                            transition-colors duration-200
                            hover:bg-admin-primary-light"
                    >
                        <Upload size={15} strokeWidth={1.7} />

                        <span className="hidden sm:inline">
                            {file || hasExisting ? "Replace" : "Choose"}
                        </span>
                    </button>
                </div>

                {(file || hasExisting) && (
                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-admin-border pt-3">
                        <div className="flex min-w-0 items-center gap-2">
                            <Check
                                size={15}
                                strokeWidth={2}
                                className="shrink-0 text-admin-success"
                            />

                            <span className="truncate text-xs text-admin-muted">
                                {file?.name || "Current media"}
                            </span>
                        </div>

                        {(file || (hasExisting && error)) && (
                            <button
                                type="button"
                                onClick={() => onChange(undefined)}
                                aria-label={`Undo ${label.toLowerCase()} selection`}
                                className="flex shrink-0 cursor-pointer items-center gap-1 text-xs font-medium 
                                    text-admin-primary hover:underline"
                            >
                                <RotateCcw size={13} strokeWidth={1.8} />
                                Undo
                            </button>
                        )}
                    </div>
                )}
            </div>

            {error && (
                <p
                    role="alert"
                    className="mt-1.5 text-xs text-admin-danger"
                >
                    {error}
                </p>
            )}
        </div>
    );
};
