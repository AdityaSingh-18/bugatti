import {
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    type FormEvent,
} from "react";

import {
    AlertCircle,
    Check,
    Heart,
    ImagePlus,
    Images,
    Info,
    LoaderCircle,
    MessageCircle,
    RotateCcw,
    Upload,
    X,
} from "lucide-react";

import { useReducedMotion } from "framer-motion";

import { LivePostPreview } from "./LivePostPreview";
import { DemoNotice } from "../auth/DemoNotice";

import { saveAdminLivePost } from "../../../services/livePosts.service";
import { MAX_MEDIA_SIZE } from "../../../services/media.service";

import { useAuth } from "../../../hooks/useAuth";

import {
    MAX_ENGAGEMENT_COUNT,
    MAX_IMAGE_ALT_LENGTH,
    type AdminLivePost,
} from "../../../types/livePost";

type Props = {
    post: AdminLivePost | null;
    isFirstPost: boolean;
    onSave: (post: AdminLivePost) => void;
    onCancel: () => void;
};

type FormErrors = {
    image?: string;
    imageAlt?: string;
    likeCount?: string;
    commentCount?: string;
};

const allowedImageTypes = new Set([
    "image/avif",
    "image/jpeg",
    "image/png",
    "image/webp",
]);

// Validate engagement input
const isValidCount = (value: string) => {
    return (
        /^\d+$/.test(value) &&
        Number.isSafeInteger(Number(value)) &&
        Number(value) <= MAX_ENGAGEMENT_COUNT
    );
};

export const LivePostForm = ({
    post,
    isFirstPost,
    onSave,
    onCancel,
}: Props) => {
    const { canManageContent } = useAuth();

    const dialogRef = useRef<HTMLDialogElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const lock = useRef(false);

    const reduceMotion = useReducedMotion();

    const isEditing = Boolean(post);

    const [file, setFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [imageReady, setImageReady] = useState(false);
    const [imageFailed, setImageFailed] = useState(false);
    const [isDragging, setIsDragging] = useState(false);

    const [imageAlt, setImageAlt] = useState(post?.imageAlt ?? "");
    const [likeCount, setLikeCount] = useState(String(post?.likeCount ?? 0));
    const [commentCount, setCommentCount] = useState(String(post?.commentCount ?? 0));

    const [errors, setErrors] = useState<FormErrors>({});
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const image = previewUrl ?? post?.image ?? null;

    const altLength = Array.from(
        imageAlt.trim().normalize("NFC")
    ).length;

    const selectedImageSize = file
        ? `${(file.size / 1024 / 1024).toFixed(2)} MB`
        : null;

    const maxImageSize = MAX_MEDIA_SIZE / 1024 / 1024;

    // Open editor
    useLayoutEffect(() => {
        const dialog = dialogRef.current!;

        dialog.showModal();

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

    // Release temporary image preview
    useEffect(() => {
        if (!previewUrl)  return;

        return () => URL.revokeObjectURL(previewUrl);
    }, [previewUrl]);

    // Clear individual validation error
    const clearError = (field: keyof FormErrors) => {
        setErrors((previous) => ({
            ...previous,
            [field]: undefined,
        }));

        setSubmitError(null);
    };

    // Select image
    const handleImageChange = (selected: File) => {
        if (lock.current)  return;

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
                image: `Image cannot exceed ${maxImageSize} MB.`,
            }));

            return;
        }

        setFile(selected);
        setImageReady(false);
        setImageFailed(false);

        setPreviewUrl(
            URL.createObjectURL(selected)
        );

        clearError("image");
    };

    // Restore original image or remove selection
    const handleResetImage = () => {
        if (lock.current)  return;

        setFile(null);
        setPreviewUrl(null);

        if (previewUrl || imageFailed) {
            setImageReady(false);
            setImageFailed(false);
        }

        clearError("image");

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    // Validate form
    const validate = () => {
        const nextErrors: FormErrors = {};

        if (errors.image) {
            nextErrors.image = errors.image;
        } else if (!image) {
            nextErrors.image = "A post image is required.";
        } else if (imageFailed) {
            nextErrors.image = "Choose a valid image.";
        } else if (!imageReady) {
            nextErrors.image = "Wait for the image to finish loading.";
        }

        if (!imageAlt.trim()) {
            nextErrors.imageAlt = "Image alternative text is required.";
        } else if (altLength > MAX_IMAGE_ALT_LENGTH) {
            nextErrors.imageAlt =
                `Alternative text cannot exceed ${MAX_IMAGE_ALT_LENGTH} characters.`;
        }

        if (!isValidCount(likeCount)) {
            nextErrors.likeCount =
                "Enter a valid non-negative whole number.";
        }

        if (!isValidCount(commentCount)) {
            nextErrors.commentCount =
                "Enter a valid non-negative whole number.";
        }

        setErrors(nextErrors);

        return Object.keys(nextErrors).length === 0;
    };

    // Save Live Post
    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (!canManageContent || lock.current)  return;
        setSubmitError(null);

        if (!validate())  return;
        lock.current = true;
        setIsSaving(true);

        try {
            const savedPost = await saveAdminLivePost(
                post,
                {
                    imageAlt: imageAlt.trim(),
                    likeCount: Number(likeCount),
                    commentCount: Number(commentCount),
                },
                file
            );

            onSave(savedPost);
        } catch (error) {
            setSubmitError(
                error instanceof Error
                    ? error.message
                    : "Unable to save Live Post."
            );
        } finally {
            lock.current = false;

            setIsSaving(false);
        }
    };

    const inputClass = `h-12 w-full rounded-xl border bg-admin-card px-4 text-sm text-admin-text outline-none
        transition-all duration-200 placeholder:text-admin-muted/60 disabled:opacity-60`;
    const validInputClass = `border-admin-border focus:border-admin-primary/50 focus:ring-3 focus:ring-admin-primary/10`;
    const invalidInputClass = `border-admin-danger/60 focus:ring-3 focus:ring-admin-danger/10`;

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="live-post-form-title"
            aria-busy={isSaving}
            onCancel={(event) => {
                event.preventDefault();

                if (!lock.current) onCancel();
            }}
            className="m-auto max-h-[92dvh] w-[calc(100%-2rem)] max-w-5xl overflow-hidden rounded-3xl
                border border-admin-border bg-admin-card p-0 text-admin-text
                shadow-[0_24px_80px_-16px_rgba(35,47,50,0.25)] backdrop:bg-black/30 backdrop:backdrop-blur-[4px]"
        >
            <form
                onSubmit={handleSubmit}
                noValidate
                className="flex max-h-[92dvh] flex-col"
            >
                {/* Header */}
                <header className="flex shrink-0 items-center justify-between gap-4 border-b border-admin-border
                    px-5 py-5 sm:px-7"
                >
                    <div className="flex items-center gap-4">
                        <div className="hidden size-12 shrink-0 items-center justify-center rounded-2xl
                            bg-admin-lavender text-[#70618F] sm:flex"
                        >
                            <Images size={22} strokeWidth={1.7} />
                        </div>

                        <div>
                            <h2
                                id="live-post-form-title"
                                className="text-xl font-semibold tracking-tight"
                            >
                                {isEditing ? "Edit Post" : "Add Post"}
                            </h2>

                            <p className="mt-1 text-[13px] text-admin-muted">
                                {isEditing
                                    ? "Update the image and engagement details."
                                    : "Create a new post for Bugatti Live."}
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
                            disabled:opacity-40"
                    >
                        <X size={20} strokeWidth={1.7} />
                    </button>
                </header>

                {/* Editor */}
                <div className="min-h-0 flex-1 overflow-y-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2">
                        {/* Form fields */}
                        <fieldset
                            disabled={isSaving}
                            className="min-w-0 space-y-6 p-5 sm:p-7"
                        >
                            {/* Image upload */}
                            <div>
                                <div className="mb-2.5 flex items-center justify-between gap-3">
                                    <span className="text-[13px] font-medium">
                                        Post image
                                    </span>

                                    {(file || errors.image) && (
                                        <button
                                            type="button"
                                            onClick={handleResetImage}
                                            className="inline-flex cursor-pointer items-center gap-1.5 text-xs
                                                font-medium text-admin-primary hover:text-admin-primary-hover"
                                        >
                                            <RotateCcw size={13} />
                                            {post ? "Restore original" : "Reset"}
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
                                    onDragOver={(event) => {
                                        event.preventDefault();

                                        if (!isSaving) {
                                            setIsDragging(true);
                                        }
                                    }}
                                    onDragLeave={() => setIsDragging(false)}
                                    onDrop={(event) => {
                                        event.preventDefault();

                                        setIsDragging(false);

                                        if (lock.current)  return;

                                        if (event.dataTransfer.files.length !== 1) {
                                            setErrors((previous) => ({
                                                ...previous,
                                                image: "Choose one image at a time.",
                                            }));

                                            return;
                                        }

                                        handleImageChange(
                                            event.dataTransfer.files[0]
                                        );
                                    }}
                                    className={`flex min-h-40 w-full cursor-pointer flex-col items-center
                                        justify-center gap-3 rounded-2xl border-2 border-dashed px-5 py-6
                                        text-center transition-colors duration-200 disabled:cursor-wait
                                        ${isDragging
                                            ? "border-admin-primary bg-admin-primary-light"
                                            : errors.image
                                                ? "border-admin-danger/50 bg-admin-rose/30"
                                                : "border-admin-border bg-admin-bg/50 hover:border-admin-primary/40 hover:bg-admin-primary-light/40"
                                        }`}
                                >
                                    <span className="pointer-events-none flex size-12 items-center justify-center
                                        rounded-xl border border-admin-border bg-admin-card text-admin-primary shadow-sm"
                                    >
                                        {image ? (
                                            <Upload size={21} strokeWidth={1.7} />
                                        ) : (
                                            <ImagePlus size={22} strokeWidth={1.7} />
                                        )}
                                    </span>

                                    <span className="pointer-events-none block max-w-full space-y-1.5">
                                        <span className="block truncate text-sm font-medium text-admin-text">
                                            {isDragging
                                                ? "Drop your image here"
                                                : file
                                                    ? file.name
                                                    : post
                                                        ? "Replace post image"
                                                        : "Drop an image or browse files"}
                                        </span>

                                        <span className="block text-xs text-admin-muted">
                                            {file
                                                ? `${selectedImageSize} · Click to replace`
                                                : `AVIF, JPEG, PNG or WebP · Max ${maxImageSize} MB`}
                                        </span>
                                    </span>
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

                            {/* Alternative text */}
                            <div>
                                <div className="mb-2.5 flex items-center justify-between gap-3">
                                    <label
                                        htmlFor="post-image-alt"
                                        className="text-[13px] font-medium"
                                    >
                                        Image alternative text
                                    </label>

                                    <span
                                        className={`text-xs font-medium tabular-nums
                                            ${altLength > MAX_IMAGE_ALT_LENGTH
                                                ? "text-admin-danger"
                                                : "text-admin-muted"
                                            }`}
                                    >
                                        {altLength} / {MAX_IMAGE_ALT_LENGTH}
                                    </span>
                                </div>

                                <textarea
                                    id="post-image-alt"
                                    rows={3}
                                    required
                                    value={imageAlt}
                                    onChange={(event) => {
                                        setImageAlt(event.target.value);

                                        clearError("imageAlt");
                                    }}
                                    placeholder="Describe what appears in the image..."
                                    aria-invalid={Boolean(errors.imageAlt)}
                                    className={`w-full resize-none rounded-xl border bg-admin-card px-4 py-3
                                        text-sm leading-6 text-admin-text outline-none transition-all duration-200
                                        placeholder:text-admin-muted/60
                                        ${errors.imageAlt || altLength > MAX_IMAGE_ALT_LENGTH
                                            ? invalidInputClass
                                            : validInputClass
                                        }`}
                                />

                                {errors.imageAlt ? (
                                    <p
                                        role="alert"
                                        className="mt-1.5 text-xs text-admin-danger"
                                    >
                                        {errors.imageAlt}
                                    </p>
                                ) : (
                                    <p className="mt-1.5 text-xs text-admin-muted">
                                        Helps screen readers describe this image.
                                    </p>
                                )}
                            </div>

                            {/* Engagement inputs */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                {/* Likes */}
                                <div>
                                    <label
                                        htmlFor="post-likes"
                                        className="mb-2.5 flex items-center gap-2 text-[13px] font-medium"
                                    >
                                        <Heart
                                            size={15}
                                            strokeWidth={1.8}
                                            className="text-[#A15F58]"
                                        />
                                        Likes
                                    </label>

                                    <input
                                        id="post-likes"
                                        type="text"
                                        inputMode="numeric"
                                        value={likeCount}
                                        onChange={(event) => {
                                            setLikeCount(event.target.value);
                                            clearError("likeCount");
                                        }}
                                        placeholder="28000"
                                        aria-invalid={Boolean(errors.likeCount)}
                                        className={`${inputClass}
                                            ${errors.likeCount
                                                ? invalidInputClass
                                                : validInputClass
                                            }`}
                                    />

                                    {errors.likeCount && (
                                        <p
                                            role="alert"
                                            className="mt-2 text-xs text-admin-danger"
                                        >
                                            {errors.likeCount}
                                        </p>
                                    )}
                                </div>

                                {/* Comments */}
                                <div>
                                    <label
                                        htmlFor="post-comments"
                                        className="mb-2.5 flex items-center gap-2 text-[13px] font-medium"
                                    >
                                        <MessageCircle
                                            size={15}
                                            strokeWidth={1.8}
                                            className="text-admin-primary"
                                        />
                                        Comments
                                    </label>

                                    <input
                                        id="post-comments"
                                        type="text"
                                        inputMode="numeric"
                                        value={commentCount}
                                        onChange={(event) => {
                                            setCommentCount(event.target.value);
                                            clearError("commentCount");
                                        }}
                                        placeholder="190"
                                        aria-invalid={Boolean(errors.commentCount)}
                                        className={`${inputClass}
                                            ${errors.commentCount
                                                ? invalidInputClass
                                                : validInputClass
                                            }`}
                                    />

                                    {errors.commentCount && (
                                        <p
                                            role="alert"
                                            className="mt-2 text-xs text-admin-danger"
                                        >
                                            {errors.commentCount}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Publication information */}
                            {canManageContent ? (
                                <div className="flex items-start gap-3 rounded-2xl border
                                    border-admin-primary/10 bg-admin-primary-light/50 p-4"
                                >
                                    <Info
                                        size={17}
                                        strokeWidth={1.7}
                                        className="mt-0.5 shrink-0 text-admin-primary"
                                    />

                                    <div>
                                        <p className="text-[13px] font-medium text-admin-primary">
                                            Publication status
                                        </p>

                                        <p className="mt-1.5 text-xs leading-5 text-admin-muted">
                                            {post
                                                ? post.isPublished
                                                    ? "Changes will be applied to the published post."
                                                    : "This post will remain a draft after saving."
                                                : isFirstPost
                                                    ? "Your first post will be published automatically."
                                                    : "This post will be saved as a draft."}
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <DemoNotice>
                                    You can preview images and change engagement counts locally.
                                    Uploading and saving are disabled.
                                </DemoNotice>
                            )}
                        </fieldset>

                        {/* Live preview */}
                        <div className="min-w-0 border-t border-admin-border bg-admin-bg/70 p-5 sm:p-7 lg:border-t-0 lg:border-l">
                            <LivePostPreview
                                image={image}
                                imageAlt={imageAlt}
                                likeCount={
                                    isValidCount(likeCount)
                                        ? Number(likeCount)
                                        : 0
                                }
                                commentCount={
                                    isValidCount(commentCount)
                                        ? Number(commentCount)
                                        : 0
                                }
                                imageFailed={imageFailed}
                                onImageLoad={() => {
                                    setImageReady(true);
                                    setImageFailed(false);
                                }}
                                onImageError={() => {
                                    setImageReady(false);
                                    setImageFailed(true);

                                    setErrors((previous) => ({
                                        ...previous,
                                        image: "The image could not be loaded.",
                                    }));
                                }}
                            />
                        </div>
                    </div>
                </div>

                {/* Submission error */}
                {submitError && (
                    <div
                        role="alert"
                        className="mx-5 mb-4 flex shrink-0 items-start gap-2.5 rounded-xl border border-admin-danger/20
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
                <footer className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t
                    border-admin-border bg-admin-card px-5 py-4 sm:px-7"
                >
                    <button
                        type="button"
                        disabled={isSaving}
                        onClick={onCancel}
                        className="h-11 cursor-pointer rounded-xl border border-admin-border px-5 text-sm font-medium 
                            text-admin-text transition-colors duration-200 hover:bg-admin-sidebar disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={
                            !canManageContent ||
                            isSaving ||
                            Boolean(errors.image) ||
                            Boolean(image && !imageReady) ||
                            altLength > MAX_IMAGE_ALT_LENGTH
                        }
                        title={
                            !canManageContent
                                ? "Saving posts is disabled in demo mode"
                                : undefined
                        }
                        className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl
                            bg-admin-primary px-5 text-sm font-medium text-white shadow-sm transition-all duration-200
                            enabled:hover:bg-admin-primary-hover motion-safe:enabled:active:scale-[0.98]
                            disabled:cursor-not-allowed disabled:opacity-50"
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
                                : isFirstPost
                                    ? "Create post"
                                    : "Save draft"}
                    </button>
                </footer>
            </form>
        </dialog>
    );
};
