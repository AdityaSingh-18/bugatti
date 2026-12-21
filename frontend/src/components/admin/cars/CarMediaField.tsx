import { useRef } from "react";
import { ImagePlus, Upload, Video } from "lucide-react";

type Props = {
    label: string;
    kind: "img" | "logo" | "video";
    value: string | null;
    error?: string;
    onChange: (file: File | null) => void;
    onResult: (valid: boolean) => void;
};

export const CarMediaField = ({ label, kind, value, error, onChange, onResult }: Props) => {
    const input = useRef<HTMLInputElement>(null);
    const video = kind === "video";
    const Icon = video ? Video : ImagePlus;
    const accept = video ? "video/mp4,video/webm" : "image/avif,image/jpeg,image/png,image/webp";
    const formats = video ? "MP4 or WebM" : "AVIF, JPG, PNG or WebP";
    const action = value ? "Replace" : "Choose file";

    return (
        <div className="rounded-xl border border-admin-border bg-admin-card p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium text-admin-text">
                    {label}
                    {video && <span className="ml-1 text-xs text-admin-muted">(optional)</span>}
                </span>
                <div className="flex items-center gap-3">
                    {video && value && (
                        <button type="button" className="cursor-pointer py-2 text-xs font-medium text-admin-danger"
                            onClick={() => onChange(null)}>
                            Remove
                        </button>
                    )}
                    <input
                        ref={input}
                        type="file"
                        hidden
                        accept={accept}
                        onChange={(event) => {
                            const file = event.currentTarget.files?.[0];
                            event.currentTarget.value = "";
                            if (file) onChange(file);
                        }}
                    />
                    <button
                        type="button"
                        id={kind}
                        aria-label={`${action} for ${label}`}
                        aria-describedby={error ? `${kind}-error` : undefined}
                        onClick={() => input.current?.click()}
                        className="flex min-h-9 cursor-pointer items-center gap-2 rounded-lg bg-admin-primary-light
                            px-3 text-xs font-medium text-admin-primary hover:bg-admin-primary hover:text-white"
                    >
                        <Upload size={14} aria-hidden="true" /> {action}
                    </button>
                </div>
            </div>
            {!value ? (
                <div className="mt-2 flex min-h-16 items-center justify-center gap-2 rounded-lg
                    border border-dashed border-admin-border bg-admin-bg text-xs text-admin-muted">
                    <Icon size={17} aria-hidden="true" /> {formats}
                </div>
            ) : video ? (
                <video key={value} src={value} controls playsInline preload="metadata"
                    aria-label="Car video preview" className="mt-2 max-h-60 w-full rounded-lg bg-admin-text"
                    onLoadedMetadata={() => onResult(true)} onError={() => onResult(false)} />
            ) : (
                <img key={value} src={value} alt={`${label} preview`}
                    onLoad={() => onResult(true)} onError={() => onResult(false)}
                    className={kind === "logo"
                        ? "mt-2 h-24 w-full rounded-lg bg-admin-text object-contain p-5"
                        : "mt-2 aspect-video w-full rounded-lg bg-admin-bg object-cover"} />
            )}
            {error && <p role="alert" id={`${kind}-error`} className="mt-2 text-xs text-admin-danger">{error}</p>}
        </div>
    );
};
