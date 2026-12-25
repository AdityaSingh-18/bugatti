import {
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    type FormEvent,
} from "react";

import {
    AlertCircle,
    Eye,
    LoaderCircle,
    X,
} from "lucide-react";

import { BannerMediaField } from "./BannerMediaField";
import { BannerFormPreview } from "./BannerFormPreview";
import { DemoNotice } from "../auth/DemoNotice";

import { saveBanner } from "../../../services/bannerEditor.service";
import { MAX_MEDIA_SIZE } from "../../../services/media.service";

import { useAuth } from "../../../hooks/useAuth";

import type {
    AdminHero,
    AdminFeature,
    BannerEditorState,
    BannerFields,
} from "../../../types/banner";

type Props = {
    editor: BannerEditorState;
    firstFeature: boolean;
    onSave: (banner: AdminHero | AdminFeature) => void;
    onCancel: () => void;
};

type MediaKey = "video" | "logo";

type Errors = Partial<
    Record<keyof BannerFields | MediaKey, string>
>;

const MAX_SVG_SIZE = 512 * 1024;

const fields = [
    {
        key: "title",
        label: "Internal title",
        placeholder: "e.g. Veyron FKP",
        maxLength: 150,
    },
    {
        key: "logoAlt",
        label: "Logo alt text",
        placeholder: "Describe the banner logo",
        maxLength: 255,
    },
    {
        key: "subtitle",
        label: "Subtitle",
        placeholder: "Enter the promotional text",
        maxLength: 300,
    },
    {
        key: "buttonText",
        label: "Button text",
        placeholder: "e.g. Witness the Legend",
        maxLength: 100,
    },
    {
        key: "buttonUrl",
        label: "Button destination",
        placeholder: "/cars or https://example.com",
        maxLength: 2048,
    },
] as const;

const isValidUrl = (value: string) => {
    if (
        value.length > 2048 ||
        value.includes("\\") ||
        /\s/.test(value) ||
        Array.from(value).some((char) => {
            const code = char.charCodeAt(0);

            return code < 32 || code === 127;
        })
    ) {
        return false;
    }

    if (value.startsWith("/") && !value.startsWith("//")) {
        return true;
    }

    if (value.startsWith("#")) {
        return /^#[a-zA-Z][\w-]*$/.test(value);
    }

    try {
        const url = new URL(value);

        return (
            url.protocol === "https:" &&
            !url.username &&
            !url.password
        );
    } catch {
        return false;
    }
};

export const BannerForm = ({
    editor,
    firstFeature,
    onSave,
    onCancel,
}: Props) => {
    const { canManageContent } = useAuth();

    const dialogRef = useRef<HTMLDialogElement>(null);
    const savingRef = useRef(false);
    const objectUrls = useRef(new Set<string>());

    const { banner, type } = editor;

    const isHero = type === "hero";
    const isEditing = Boolean(banner);

    const [values, setValues] = useState<BannerFields>(() => ({
        title: banner?.title ?? "",
        subtitle: banner?.subtitle ?? "",
        logoAlt: banner?.logoAlt ?? "",
        buttonText: banner?.buttonText ?? "",
        buttonUrl: banner?.buttonUrl ?? "",
    }));
    const [files, setFiles] = useState<Partial<Record<MediaKey, File>>>({});
    const [previews, setPreviews] = useState<Partial<Record<MediaKey, string>>>({});
    const [errors, setErrors] = useState<Errors>({});
    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);

    const video = previews.video ?? banner?.video;
    const logo = previews.logo ?? banner?.logo;

    const title = isHero
        ? isEditing
            ? "Edit Hero Section"
            : "Set up Hero Section"
        : isEditing
            ? "Edit Feature Section"
            : "Add Feature Section";

    const willPublish = isHero ||
        (banner ? banner.isPublished : firstFeature);

    // Open dialog
    useLayoutEffect(() => {
        const dialog = dialogRef.current!;

        dialog.showModal();
        dialog.querySelector<HTMLInputElement>("#title")?.focus();

        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            dialog.animate(
                [
                    {
                        opacity: 0,
                        transform: "translateY(12px) scale(0.98)",
                    },
                    {
                        opacity: 1,
                        transform: "translateY(0) scale(1)",
                    },
                ],
                {
                    duration: 260,
                    easing: "cubic-bezier(.22,1,.36,1)",
                }
            );
        }

        return () => dialog.close();
    }, []);

    // Clean up local preview URLs
    useEffect(() => {
        const urls = objectUrls.current;

        return () => {
            urls.forEach((url) => URL.revokeObjectURL(url));
            urls.clear();
        };
    }, []);

    const handleClose = () => {
        if (savingRef.current)  return;

        onCancel();
    };

    // Update text fields
    const updateField = (
        key: keyof BannerFields,
        value: string
    ) => {
        setValues((prev) => ({
            ...prev,
            [key]: value,
        }));

        setErrors((prev) => ({
            ...prev,
            [key]: undefined,
        }));

        setSaveError(null);
    };

    // Select or restore media
    const selectMedia = (
        key: MediaKey,
        file: File | undefined
    ) => {
        if (savingRef.current) return;

        setSaveError(null);

        const supported = key === "video"
            ? ["video/mp4", "video/webm"]
            : [
                "image/svg+xml",
                "image/jpeg",
                "image/png",
                "image/avif",
                "image/webp",
            ];

        if (
            file &&
            (!file.size || !supported.includes(file.type))
        ) {
            setErrors((prev) => ({
                ...prev,
                [key]: "Choose a supported, non-empty media file.",
            }));

            return;
        }

        const isSvg = file?.type === "image/svg+xml";
        const limit = isSvg ? MAX_SVG_SIZE : MAX_MEDIA_SIZE;

        if (file && file.size > limit) {
            setErrors((prev) => ({
                ...prev,
                [key]: isSvg
                    ? "SVG files cannot exceed 512 KiB."
                    : "File size cannot exceed 4 MiB.",
            }));

            return;
        }

        const previousUrl = previews[key];
        const nextUrl = file
            ? URL.createObjectURL(file)
            : undefined;

        if (nextUrl) {
            objectUrls.current.add(nextUrl);
        }

        if (previousUrl) {
            URL.revokeObjectURL(previousUrl);
            objectUrls.current.delete(previousUrl);
        }

        setFiles((prev) => ({
            ...prev,
            [key]: file,
        }));

        setPreviews((prev) => ({
            ...prev,
            [key]: nextUrl,
        }));

        setErrors((prev) => ({
            ...prev,
            [key]: undefined,
        }));
    };

    // Validate and submit
    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (!canManageContent || savingRef.current)  return;

        const nextErrors: Errors = {};

        for (const field of fields) {
            const value = values[field.key].trim();

            if (field.key !== "buttonUrl" && !value) {
                nextErrors[field.key] = `${field.label} is required.`;
            }

            if (value.length > field.maxLength) {
                nextErrors[field.key] =
                    `Maximum ${field.maxLength} characters allowed.`;
            }
        }

        if (
            values.buttonUrl.trim() &&
            !isValidUrl(values.buttonUrl.trim())
        ) {
            nextErrors.buttonUrl =
                "Enter a valid HTTPS URL, internal path or page anchor.";
        }

        if (!video) {
            nextErrors.video = "Background video is required.";
        }

        if (!logo) {
            nextErrors.logo = "Banner logo is required.";
        }

        if (errors.video) {
            nextErrors.video = errors.video;
        }

        if (errors.logo) {
            nextErrors.logo = errors.logo;
        }

        setErrors(nextErrors);

        const firstError = Object.keys(nextErrors)[0];

        if (firstError) {
            dialogRef.current
                ?.querySelector<HTMLElement>(`#${firstError}`)
                ?.focus();

            return;
        }

        savingRef.current = true;
        setIsSaving(true);
        setSaveError(null);

        try {
            const savedBanner = await saveBanner(
                type,
                banner,
                {
                    title: values.title.trim(),
                    subtitle: values.subtitle.trim(),
                    logoAlt: values.logoAlt.trim(),
                    buttonText: values.buttonText.trim(),
                    buttonUrl: values.buttonUrl.trim(),
                },
                files
            );

            onSave(savedBanner);
        } catch (error) {
            setSaveError(
                error instanceof Error
                    ? error.message
                    : "Unable to save banner. Please try again."
            );
        } finally {
            savingRef.current = false;
            setIsSaving(false);
        }
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="banner-editor-title"
            onCancel={(event) => {
                event.preventDefault();
                handleClose();
            }}
            className="m-auto max-h-[92dvh] w-[calc(100%-2rem)]
                max-w-5xl overflow-hidden rounded-3xl border
                border-admin-border bg-admin-card p-0 text-admin-text
                shadow-2xl backdrop:bg-black/35 backdrop:backdrop-blur-sm"
        >
            <form
                onSubmit={handleSubmit}
                noValidate
                aria-busy={isSaving}
                className="flex max-h-[92dvh] flex-col"
            >
                {/* Header */}
                <header className="flex shrink-0 items-center justify-between gap-4 border-b 
                  border-admin-border px-5 py-5 sm:px-7"
                >
                    <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[1.5px] text-admin-muted">
                            Banner Sections
                        </p>

                        <h2
                            id="banner-editor-title"
                            className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl"
                        >
                            {title}
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={isSaving}
                        aria-label="Close editor"
                        className="grid size-10 shrink-0 cursor-pointer
                            place-items-center rounded-xl border
                            border-admin-border transition-colors
                            hover:bg-admin-sidebar disabled:opacity-50"
                    >
                        <X size={19} strokeWidth={1.7} />
                    </button>
                </header>

                {/* Editor Content */}
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                    <div className="grid lg:grid-cols-2">
                        {/* Preview and Media */}
                        <div className="min-w-0 border-b border-admin-border bg-admin-bg/70 p-5 sm:p-7 
                            lg:border-r lg:border-b-0"
                        >
                            <div className="mb-4 flex items-center justify-between gap-3">
                                <h3 className="flex items-center gap-2 font-semibold">
                                    <Eye
                                        size={18}
                                        strokeWidth={1.7}
                                        className="text-admin-primary"
                                    />

                                    Live preview
                                </h3>

                                <span className="rounded-full bg-admin-primary-light px-3 py-1 text-xs 
                                    font-medium text-admin-primary">
                                    {isHero ? "Hero" : "Feature"}
                                </span>
                            </div>

                            <BannerFormPreview
                                key={`${video}-${logo}`}
                                video={video}
                                logo={logo}
                                logoAlt={values.logoAlt}
                                subtitle={values.subtitle}
                                buttonText={values.buttonText}
                                onVideoError={() => {
                                    if (!files.video)  return;
                                    setErrors((prev) => ({
                                        ...prev,
                                        video: "Unable to preview video.",
                                    }));
                                }}
                                onLogoError={() => {
                                    if (!files.logo)  return;
                                    setErrors((prev) => ({
                                        ...prev,
                                        logo: "Unable to preview logo.",
                                    }));
                                }}
                            />

                            <fieldset
                                disabled={isSaving}
                                className="mt-6 min-w-0 space-y-3"
                            >
                                <legend className="mb-3 text-sm font-semibold">
                                    Banner media
                                </legend>

                                <BannerMediaField
                                    kind="video"
                                    file={files.video}
                                    hasExisting={Boolean(banner?.video)}
                                    error={errors.video}
                                    onChange={(file) => selectMedia("video", file)}
                                />

                                <BannerMediaField
                                    kind="logo"
                                    file={files.logo}
                                    hasExisting={Boolean(banner?.logo)}
                                    error={errors.logo}
                                    onChange={(file) => selectMedia("logo", file)}
                                />

                                <p className="text-xs leading-5 text-admin-muted">
                                    Use a transparent logo for best results.
                                    SVG files must be under 512 KiB.
                                    Other files can be up to 4 MiB.
                                </p>
                            </fieldset>
                        </div>

                        {/* Banner Details */}
                        <fieldset
                            disabled={isSaving}
                            className="min-w-0 space-y-5 p-5 sm:p-7"
                        >
                            <h3 className="font-semibold">
                                Banner details
                            </h3>

                            {fields.map((field) => {
                                const {
                                    key,
                                    label,
                                    placeholder,
                                    maxLength,
                                } = field;

                                const inputClass = `w-full rounded-xl border
                                    bg-admin-card px-3.5 text-sm outline-none
                                    transition-colors duration-200
                                    placeholder:text-admin-muted/65
                                    focus:border-admin-primary
                                    focus:ring-3 focus:ring-admin-primary/10
                                    ${errors[key]
                                        ? "border-admin-danger"
                                        : "border-admin-border"
                                    }`;

                                return (
                                    <div key={key}>
                                        <div className="mb-2 flex items-center justify-between gap-3">
                                            <label
                                                htmlFor={key}
                                                className="text-sm font-medium"
                                            >
                                                {label}

                                                {key === "buttonUrl" && (
                                                    <span className="ml-1 text-xs font-normal text-admin-muted">
                                                        (optional)
                                                    </span>
                                                )}
                                            </label>

                                            {key === "subtitle" && (
                                                <span className="text-xs tabular-nums text-admin-muted">
                                                    {values[key].length}/{maxLength}
                                                </span>
                                            )}
                                        </div>

                                        {key === "subtitle" ? (
                                            <textarea
                                                id={key}
                                                rows={3}
                                                required
                                                maxLength={maxLength}
                                                placeholder={placeholder}
                                                value={values[key]}
                                                aria-invalid={Boolean(errors[key])}
                                                aria-describedby={
                                                    errors[key]
                                                        ? `${key}-error`
                                                        : undefined
                                                }
                                                onChange={(event) =>
                                                    updateField(key, event.target.value)
                                                }
                                                className={`${inputClass} resize-none py-3`}
                                            />
                                        ) : (
                                            <input
                                                id={key}
                                                type="text"
                                                required={key !== "buttonUrl"}
                                                maxLength={maxLength}
                                                placeholder={placeholder}
                                                value={values[key]}
                                                aria-invalid={Boolean(errors[key])}
                                                aria-describedby={
                                                    errors[key]
                                                        ? `${key}-error`
                                                        : undefined
                                                }
                                                onChange={(event) =>
                                                    updateField(key, event.target.value)
                                                }
                                                className={`${inputClass} h-11`}
                                            />
                                        )}

                                        {errors[key] ? (
                                            <p
                                                id={`${key}-error`}
                                                role="alert"
                                                className="mt-1.5 text-xs text-admin-danger"
                                            >
                                                {errors[key]}
                                            </p>
                                        ) : key === "title" ? (
                                            <p className="mt-1.5 text-xs text-admin-muted">
                                                Only visible in the admin panel.
                                            </p>
                                        ) : null}
                                    </div>
                                );
                            })}
                        </fieldset>
                    </div>
                </div>

                {/* Footer */}
                <footer className="shrink-0 border-t border-admin-border bg-admin-card px-5 py-4 sm:px-7">
                    {saveError && (
                        <div
                            role="alert"
                            className="mb-4 flex items-start gap-2.5 rounded-xl border border-admin-danger/15 
                                bg-admin-danger/5 px-4 py-3 text-sm text-admin-danger"
                        >
                            <AlertCircle
                                size={17}
                                className="mt-0.5 shrink-0"
                            />

                            {saveError}
                        </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-4">
                        {canManageContent ? (
                            <p className="text-xs text-admin-muted">
                                {willPublish
                                    ? "This section will be published."
                                    : "This section will be saved as a draft."}
                            </p>
                        ) : (
                            <DemoNotice className="min-w-0 flex-1 basis-60">
                                Preview changes locally. Uploading and saving are disabled.
                            </DemoNotice>
                        )}

                        <div className="ml-auto flex items-center gap-3">
                            <button
                                type="button"
                                disabled={isSaving}
                                onClick={handleClose}
                                className="h-11 cursor-pointer rounded-xl border
                                    border-admin-border bg-admin-card px-4 text-sm
                                    font-medium transition-colors hover:bg-admin-sidebar
                                    disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={!canManageContent || isSaving}
                                title={
                                    !canManageContent
                                        ? "Saving banners is disabled in demo mode"
                                        : undefined
                                }
                                className="inline-flex h-11 cursor-pointer items-center
                                    justify-center gap-2 rounded-xl bg-admin-primary
                                    px-5 text-sm font-medium text-white
                                    transition-colors hover:bg-admin-primary-hover
                                    disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {isSaving && (
                                    <LoaderCircle
                                        size={17}
                                        className="motion-safe:animate-spin"
                                    />
                                )}

                                {isSaving
                                    ? "Saving…"
                                    : isEditing
                                        ? "Save changes"
                                        : willPublish
                                            ? "Save and publish"
                                            : "Save draft"}
                            </button>
                        </div>
                    </div>
                </footer>
            </form>
        </dialog>
    );
};
