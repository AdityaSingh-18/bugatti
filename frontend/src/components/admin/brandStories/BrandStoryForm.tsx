import {
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    type FormEvent,
} from "react";

import {
    AlertCircle,
    BookOpen,
    Check,
    ImagePlus,
    LoaderCircle,
    RotateCcw,
    Upload,
    X,
} from "lucide-react";

import { useReducedMotion } from "framer-motion";

import { BrandStoryPreview } from "./BrandStoryPreview";
import { DemoNotice } from "../auth/DemoNotice";

import { saveAdminBrandStory } from "../../../services/brandStories.service";
import { MAX_MEDIA_SIZE } from "../../../services/media.service";

import { useAuth } from "../../../hooks/useAuth";

import type {
    AdminBrandStory,
    BrandStoryFields,
} from "../../../types/brandStory";

type Props = {
    story: AdminBrandStory | null;
    firstStory: boolean;
    onSave: (story: AdminBrandStory) => void;
    onCancel: () => void;
};

type Errors = Partial<
    Record<keyof BrandStoryFields | "image", string>
>;

const allowedImageTypes = new Set([
    "image/avif",
    "image/jpeg",
    "image/png",
    "image/webp",
]);

const fieldsConfig = [
    {
        key: "title",
        label: "Story title",
        placeholder: "Enter Story title",
        maxLength: 150,
    },
    {
        key: "imageAlt",
        label: "Image alt text",
        placeholder: "Describe the story image",
        maxLength: 300,
    },
    {
        key: "buttonText",
        label: "Button text",
        placeholder: "Learn More",
        maxLength: 80,
    },
    {
        key: "buttonUrl",
        label: "Button destination",
        placeholder: "/destination",
        maxLength: 2048,
    },
] as const;

// Validate button destination
const isValidButtonUrl = (value: string) => {
    if (
        /[\s\\]/u.test(value) ||
        Array.from(value).some((character) => {
            const code = character.charCodeAt(0);

            return code < 32 || code === 127;
        })
    ) {
        return false;
    }

    if (value.startsWith("/")) {
        return !value.startsWith("//");
    }

    if (value.startsWith("#")) {
        return value.length > 1;
    }

    if (!/^https:\/\/[^/]/i.test(value)) {
        return false;
    }

    try {
        const url = new URL(value);

        return !url.username && !url.password;
    } catch {
        return false;
    }
};

export const BrandStoryForm = ({
    story,
    firstStory,
    onSave,
    onCancel,
}: Props) => {
    const { canManageContent } = useAuth();

    const dialogRef = useRef<HTMLDialogElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const titleRef = useRef<HTMLInputElement>(null);
    const lock = useRef(false);

    const reduceMotion = useReducedMotion();

    const isEditing = Boolean(story);

    const [fields, setFields] = useState<BrandStoryFields>({
        title: story?.title ?? "",
        imageAlt: story?.imageAlt ?? "",
        buttonText: story?.buttonText ?? "Learn More",
        buttonUrl: story?.buttonUrl ?? "",
    });
    const [file, setFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [imageReady, setImageReady] = useState(false);
    const [imageFailed, setImageFailed] = useState(false);
    const [errors, setErrors] = useState<Errors>({});
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const image = previewUrl ?? story?.image ?? null;

    // Open dialog
    useLayoutEffect(() => {
        const dialog = dialogRef.current!;

        dialog.showModal();

        titleRef.current?.focus();

        if (!reduceMotion) {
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
                    duration: 250,
                    easing: "cubic-bezier(.22,1,.36,1)",
                }
            );
        }

        return () => dialog.close();
    }, [reduceMotion]);

    // Release temporary image URLs
    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    // Update form fields
    const handleFieldChange = (
        key: keyof BrandStoryFields,
        value: string
    ) => {
        setFields((previous) => ({
            ...previous,
            [key]: value,
        }));

        setErrors((previous) => ({
            ...previous,
            [key]: undefined,
        }));

        setSubmitError(null);
    };

    // Select image
    const handleImageChange = (selected: File) => {
        setSubmitError(null);

        if (!allowedImageTypes.has(selected.type)) {
            setErrors((previous) => ({
                ...previous,
                image: "Choose an AVIF, JPEG, PNG or WebP image.",
            }));

            return;
        }

        if (selected.size === 0) {
            setErrors((previous) => ({
                ...previous,
                image: "The selected image is empty.",
            }));

            return;
        }

        if (selected.size > MAX_MEDIA_SIZE) {
            setErrors((previous) => ({
                ...previous,
                image: `Image must be smaller than or equal to ${
                    MAX_MEDIA_SIZE / 1024 / 1024
                } MB.`,
            }));

            return;
        }

        setFile(selected);
        setImageReady(false);
        setImageFailed(false);

        setPreviewUrl(URL.createObjectURL(selected));

        setErrors((previous) => ({
            ...previous,
            image: undefined,
        }));
    };

    // Undo image selection
    const resetImage = () => {
        setFile(null);
        setPreviewUrl(null);
        setImageReady(false);
        setImageFailed(false);
        setSubmitError(null);

        setErrors((previous) => ({
            ...previous,
            image: undefined,
        }));

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    // Validate form
    const validate = () => {
        const nextErrors: Errors = {};

        if (!fields.title.trim()) {
            nextErrors.title = "Story title is required.";
        }

        if (!fields.imageAlt.trim()) {
            nextErrors.imageAlt = "Image alt text is required.";
        }

        if (!fields.buttonText.trim()) {
            nextErrors.buttonText = "Button text is required.";
        }

        if (
            fields.buttonUrl.trim() &&
            !isValidButtonUrl(fields.buttonUrl.trim())
        ) {
            nextErrors.buttonUrl =
                "Enter a valid internal path, anchor or HTTPS URL.";
        }

        // Preserve image selection errors
        if (errors.image) {
            nextErrors.image = errors.image;
        } else if (!file && !story?.imageId) {
            nextErrors.image = "Choose a story image.";
        } else if (file && imageFailed) {
            nextErrors.image = "The selected image could not be loaded.";
        }

        setErrors(nextErrors);

        return (
            Object.keys(nextErrors).length === 0 &&
            (!file || imageReady)
        );
    };

    // Save Brand Story
    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (!canManageContent || lock.current)  return;

        setSubmitError(null);

        if (!validate()) return;

        lock.current = true;
        setIsSaving(true);

        try {
            const savedStory = await saveAdminBrandStory(
                story,
                fields,
                file
            );

            onSave(savedStory);
        } catch (error) {
            setSubmitError(
                error instanceof Error
                    ? error.message
                    : "Unable to save Brand Story."
            );
        } finally {
            lock.current = false;
            setIsSaving(false);
        }
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="brand-story-form-title"
            aria-busy={isSaving}
            onCancel={(event) => {
                event.preventDefault();

                if (!lock.current) onCancel();
            }}
            className="m-auto max-h-[92dvh] w-[calc(100%-2rem)] max-w-5xl overflow-hidden rounded-3xl border 
                border-admin-border bg-admin-card p-0 text-admin-text shadow-[0_24px_80px_-16px_rgba(35,47,50,0.25)]
                backdrop:bg-black/30 backdrop:backdrop-blur-[4px]"
        >
            <form
                onSubmit={handleSubmit}
                noValidate
                className="flex max-h-[92dvh] flex-col"
            >
                {/* Header */}
                <header className="flex shrink-0 items-center justify-between gap-4 border-b border-admin-border px-5 py-5 sm:px-7">
                    <div className="flex items-center gap-4">
                        <div className="hidden size-12 shrink-0 items-center justify-center rounded-2xl bg-admin-peach
                            text-[#92633D] sm:flex"
                        >
                            <BookOpen size={22} strokeWidth={1.7} />
                        </div>

                        <div>
                            <h2
                                id="brand-story-form-title"
                                className="text-xl font-semibold tracking-tight text-admin-text"
                            >
                                {isEditing
                                    ? "Edit Brand Story"
                                    : "Add Brand Story"}
                            </h2>

                            <p className="mt-1 text-[13px] text-admin-muted">
                                {isEditing
                                    ? "Update the content and image of this story."
                                    : "Create a new story for La Maison Bugatti."}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        disabled={isSaving}
                        onClick={onCancel}
                        aria-label="Close editor"
                        className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl
                            text-admin-muted transition-colors hover:bg-admin-sidebar hover:text-admin-text
                            disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <X size={20} strokeWidth={1.7} />
                    </button>
                </header>

                {/* Editor content */}
                <div className="min-h-0 flex-1 overflow-y-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr]">
                        {/* Form fields */}
                        <fieldset
                            disabled={isSaving}
                            className="min-w-0 space-y-5 p-5 sm:p-7"
                        >
                            {/* Image upload */}
                            <div>
                                <div className="mb-2 flex items-center justify-between gap-3">
                                    <span className="text-[13px] font-medium text-admin-text">
                                        Story image
                                    </span>

                                    {(file || errors.image) && (
                                        <button
                                            type="button"
                                            onClick={resetImage}
                                            className="flex cursor-pointer items-center gap-1.5 text-xs
                                                font-medium text-admin-primary hover:underline"
                                        >
                                            <RotateCcw size={13} />

                                            {story ? "Undo replacement" : "Reset"}
                                        </button>
                                    )}
                                </div>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/avif,image/jpeg,image/png,image/webp"
                                    className="hidden"
                                    onChange={(event) => {
                                        const selected = event.target.files?.[0];

                                        if (selected) {
                                            handleImageChange(selected);
                                        }

                                        event.target.value = "";
                                    }}
                                />

                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className={`group flex w-full cursor-pointer items-center gap-4 rounded-2xl border
                                        border-dashed p-4 text-left transition-colors duration-200
                                        ${errors.image
                                            ? "border-admin-danger/50 bg-admin-rose/40"
                                            : "border-admin-primary/25 bg-admin-bg/60 hover:border-admin-primary/50 hover:bg-admin-primary-light/40"
                                        }`}
                                >
                                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl
                                        bg-admin-primary-light text-admin-primary"
                                    >
                                        {image ? (
                                            <Upload size={21} strokeWidth={1.7} />
                                        ) : (
                                            <ImagePlus size={22} strokeWidth={1.7} />
                                        )}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium text-admin-text">
                                            {file?.name ?? (
                                                story
                                                    ? "Replace image"
                                                    : "Choose an image"
                                            )}
                                        </p>

                                        <p className="mt-1 text-xs leading-5 text-admin-muted">
                                            AVIF, JPG, PNG or WebP · Max{" "}
                                            {MAX_MEDIA_SIZE / 1024 / 1024} MB
                                        </p>
                                    </div>
                                </button>

                                {errors.image && (
                                    <p
                                        role="alert"
                                        className="mt-2 text-xs text-admin-danger"
                                    >
                                        {errors.image}
                                    </p>
                                )}
                            </div>

                            {/* Text fields */}
                            {fieldsConfig.map((field) => (
                                <div key={field.key}>
                                    <div className="mb-2 flex items-center justify-between gap-3">
                                        <label
                                            htmlFor={`story-${field.key}`}
                                            className="text-[13px] font-medium text-admin-text"
                                        >
                                            {field.label}

                                            {field.key === "buttonUrl" && (
                                                <span className="ml-1.5 text-xs font-normal text-admin-muted">
                                                    (Optional)
                                                </span>
                                            )}
                                        </label>

                                        {field.key !== "buttonUrl" && (
                                            <span className="text-[11px] tabular-nums text-admin-muted">
                                                {fields[field.key].length}
                                                {" / "}
                                                {field.maxLength}
                                            </span>
                                        )}
                                    </div>

                                    <input
                                        ref={field.key === "title"
                                            ? titleRef
                                            : undefined
                                        }
                                        id={`story-${field.key}`}
                                        type="text"
                                        value={fields[field.key]}
                                        maxLength={field.maxLength}
                                        placeholder={field.placeholder}
                                        required={field.key !== "buttonUrl"}
                                        aria-invalid={Boolean(errors[field.key])}
                                        aria-describedby={
                                            errors[field.key]
                                                ? `error-${field.key}`
                                                : undefined
                                        }
                                        onChange={(event) => handleFieldChange(
                                            field.key,
                                            event.target.value
                                        )}
                                        className={`h-11 w-full rounded-xl border bg-admin-card px-3.5 text-sm
                                            text-admin-text outline-none transition-all duration-200
                                            placeholder:text-admin-muted/60 disabled:opacity-60
                                            ${errors[field.key]
                                                ? "border-admin-danger/60 focus:ring-3 focus:ring-admin-danger/10"
                                                : "border-admin-border focus:border-admin-primary/50 focus:ring-3 focus:ring-admin-primary/10"
                                            }`}
                                    />

                                    {errors[field.key] && (
                                        <p
                                            id={`error-${field.key}`}
                                            role="alert"
                                            className="mt-2 text-xs text-admin-danger"
                                        >
                                            {errors[field.key]}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </fieldset>

                        {/* Preview panel */}
                        <div className="min-w-0 border-t border-admin-border bg-admin-bg/70 p-5 sm:p-7 lg:border-t-0 lg:border-l">
                            <div className="space-y-6 lg:sticky lg:top-7">
                                <BrandStoryPreview
                                    fields={fields}
                                    image={image}
                                    onImageLoad={() => {
                                        setImageReady(true);
                                        setImageFailed(false);
                                    }}
                                    onImageError={() => {
                                        setImageReady(false);
                                        setImageFailed(true);

                                        if (file) {
                                            setErrors((previous) => ({
                                                ...previous,
                                                image: "The selected image could not be loaded.",
                                            }));
                                        }
                                    }}
                                />

                                {imageFailed && !file && (
                                    <p className="text-xs text-admin-danger">
                                        The existing image could not be loaded. You can select a replacement.
                                    </p>
                                )}

                                {/* Publication information */}
                                {canManageContent ? (
                                    <div className="rounded-2xl border border-admin-border bg-admin-card p-4">
                                        <div className="flex items-center gap-2.5">
                                            <span className={`size-2 rounded-full
                                                ${story?.isPublished || (!story && firstStory)
                                                    ? "bg-admin-success"
                                                    : "bg-admin-warning"
                                                }`}
                                            />

                                            <h4 className="text-[13px] font-semibold text-admin-text">
                                                {story
                                                    ? story.isPublished
                                                        ? "Published story"
                                                        : "Draft story"
                                                    : firstStory
                                                        ? "Publish on creation"
                                                        : "Save as draft"}
                                            </h4>
                                        </div>

                                        <p className="mt-2 text-xs leading-5 text-admin-muted">
                                            {story
                                                ? story.isPublished
                                                    ? "Saved changes will update the published story."
                                                    : "This story will remain a draft after saving."
                                                : firstStory
                                                    ? "Your first story will be published automatically."
                                                    : "New stories are saved as drafts until you publish them."}
                                        </p>
                                    </div>
                                ) : (
                                    <DemoNotice>
                                        You can edit story details and preview images locally.
                                        Uploading and saving are disabled.
                                    </DemoNotice>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Submission error */}
                {submitError && (
                    <div
                        role="alert"
                        className="mx-5 mb-4 flex items-start gap-2.5 rounded-xl border border-admin-danger/20
                            bg-admin-rose/50 px-4 py-3 text-sm text-admin-danger sm:mx-7"
                    >
                        <AlertCircle
                            size={17}
                            className="mt-0.5 shrink-0"
                        />

                        {submitError}
                    </div>
                )}

                {/* Footer */}
                <footer className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-admin-border
                    bg-admin-card px-5 py-4 sm:px-7">
                    <button
                        type="button"
                        disabled={isSaving}
                        onClick={onCancel}
                        className="h-11 cursor-pointer rounded-xl border border-admin-border px-5 text-sm
                            font-medium text-admin-text transition-colors hover:bg-admin-sidebar disabled:cursor-not-allowed
                            disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={
                            !canManageContent ||
                            isSaving ||
                            Boolean(file && !imageReady)
                        }
                        title={
                            !canManageContent
                                ? "Saving stories is disabled in demo mode"
                                : undefined
                        }
                        className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-admin-primary
                            px-5 text-sm font-medium text-white shadow-sm transition-all duration-200
                            enabled:hover:bg-admin-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isSaving ? (
                            <LoaderCircle
                                size={17}
                                className="motion-safe:animate-spin"
                            />
                        ) : (
                            <Check size={17} strokeWidth={1.8} />
                        )}

                        {isSaving
                            ? "Saving..."
                            : isEditing
                                ? "Save changes"
                                : firstStory
                                    ? "Create and publish"
                                    : "Save as draft"}
                    </button>
                </footer>
            </form>
        </dialog>
    );
};
