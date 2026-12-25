import {
    useLayoutEffect,
    useRef,
    useState,
    type FormEvent,
} from "react";

import {
    AlertCircle,
    LoaderCircle,
    X,
} from "lucide-react";

import { CarMediaField } from "./CarMediaField";
import { DemoNotice } from "../auth/DemoNotice";

import { saveCarWithMedia } from "../../../services/cars.service";
import { MAX_MEDIA_SIZE } from "../../../services/media.service";

import { useAuth } from "../../../hooks/useAuth";

import type {
    Car,
    CarMediaFiles,
} from "../../../types/car";

type Props = {
    car: Car | null;
    cars: Car[];
    previewFile: (file: File) => string;
    onSave: (car: Car) => void;
    onCancel: () => void;
};

const fields = [
    {
        key: "name",
        label: "Model name",
        placeholder: "Bugatti Tourbillon",
    },
    {
        key: "text",
        label: "Description",
        placeholder: "A short line for the homepage",
    },
    {
        key: "imgAlt",
        label: "Image alt text",
        placeholder: "Describe what’s visible in the photo",
    },
] as const;

const media = [
    {
        key: "img",
        label: "Car image",
    },
    {
        key: "logo",
        label: "Model logo",
    },
    {
        key: "video",
        label: "Video",
    },
] as const;

type MediaKey = typeof media[number]["key"];
type Field = typeof fields[number]["key"] | MediaKey;
type Errors = Partial<Record<Field, string>>;

type FormValues = Pick<
    Car,
    "name" | "text" | "imgAlt" | "img" | "logo" | "video"
>;

const normalize = (name: string) => {
    return name.trim().replace(/\s+/g, " ").toLowerCase();
};

export const CarForm = ({
    car,
    cars,
    previewFile,
    onSave,
    onCancel,
}: Props) => {
    const { canManageContent } = useAuth();
  
    const dialog = useRef<HTMLDialogElement>(null);
    const savingRef = useRef(false);

    const [values, setValues] = useState<FormValues>(() => ({
        name: car?.name ?? "",
        text: car?.text ?? "",
        imgAlt: car?.imgAlt ?? "",
        img: car?.img ?? "",
        logo: car?.logo ?? "",
        video: car?.video ?? null,
    }));
    const [files, setFiles] = useState<CarMediaFiles>({});
    const [errors, setErrors] = useState<Errors>({});
    const [pending, setPending] = useState<Partial<Record<MediaKey, boolean>>>({});
    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);

    const checking = Object.values(pending).some(Boolean);

    // Open editor
    useLayoutEffect(() => {
        const panel = dialog.current!;
        panel.showModal();
        panel.querySelector<HTMLInputElement>("#name")?.focus();
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            panel.animate(
                [
                    { transform: "translateX(100%)" },
                    { transform: "translateX(0)" },
                ],
                {
                    duration: 260,
                    easing: "cubic-bezier(.22,1,.36,1)",
                }
            );
        }
        return () => panel.close();
    }, []);

    // Close editor
    const handleClose = () => {
        if (savingRef.current)  return;
        onCancel();
    };

    // Select media
    const selectMedia = (
        key: MediaKey,
        file: File | null
    ) => {
        if (savingRef.current)  return;

        setSaveError(null);

        const supported = key === "video"
            ? ["video/mp4", "video/webm"]
            : ["image/avif", "image/jpeg", "image/png", "image/webp"];

        if (
            file &&
            (
                !file.size ||
                (file.type && !supported.includes(file.type))
            )
        ) {
            setErrors((prev) => ({
                ...prev,
                [key]: "Choose a non-empty file in a supported format.",
            }));

            return;
        }

        if (file && file.size > MAX_MEDIA_SIZE) {
            setErrors((prev) => ({
                ...prev,
                [key]: "File size cannot exceed 4 MiB.",
            }));

            return;
        }

        if (!file && key !== "video")  return;

        const url = file ? previewFile(file) : null;

        setFiles((prev) => ({
            ...prev,
            [key]: file,
        }));

        setValues((prev) => ({
            ...prev,
            [key]: url,
        }));

        setErrors((prev) => ({
            ...prev,
            [key]: undefined,
        }));

        setPending((prev) => ({
            ...prev,
            [key]: Boolean(file),
        }));
    };

    // Submit form
    const submit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (!canManageContent || checking || savingRef.current)  return;

        setSaveError(null);

        const next: Errors = {};
        for (const { key, label } of fields) {
            if (!values[key].trim()) {
                next[key] = `${label} is required.`;
            }
        }

        if (values.name.trim().length > 150) {
            next.name = "Model name cannot exceed 150 characters.";
        }

        if (
            cars.some(
                (item) =>
                    item.id !== car?.id &&
                    normalize(item.name) === normalize(values.name)
            )
        ) {
            next.name = "A model with this name already exists.";
        }

        for (const { key, label } of media) {
            if (errors[key]) {
                next[key] = errors[key];
            } else if (key !== "video" && !values[key]) {
                next[key] = `${label} is required.`;
            }
        }

        setErrors(next);

        const first = Object.keys(next)[0];
        if (first) {
            dialog.current
                ?.querySelector<HTMLElement>(`#${first}`)
                ?.focus();

            return;
        }

        savingRef.current = true;
        setIsSaving(true);

        try {
            const savedCar = await saveCarWithMedia(
                car?.id ?? null,
                {
                    name: values.name,
                    text: values.text,
                    imgAlt: values.imgAlt,
                },
                files
            );

            onSave(savedCar);
        } catch (error) {
            setSaveError(
                error instanceof Error
                    ? error.message
                    : "Unable to save car. Please try again."
            );
        } finally {
            savingRef.current = false;
            setIsSaving(false);
        }
    };

    return (
        <dialog
            ref={dialog}
            aria-labelledby="editor-title"
            onCancel={(event) => {
                event.preventDefault();
                handleClose();
            }}
            className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-xl
                overflow-hidden border-0 bg-admin-card p-0 text-admin-text shadow-2xl
                backdrop:bg-admin-text/35 backdrop:backdrop-blur-sm"
        >
            <form
                onSubmit={submit}
                noValidate
                aria-busy={isSaving}
                className="flex h-full flex-col"
            >
                {/* Header */}
                <header className="flex shrink-0 items-center justify-between gap-4 border-b border-admin-border p-5 sm:px-7">
                    <div>
                        <p className="text-[11px] font-semibold tracking-[0.14em] text-admin-muted uppercase">
                            Car collection
                        </p>

                        <h2
                            id="editor-title"
                            className="mt-1 text-2xl font-semibold tracking-tight"
                        >
                            {car ? "Edit car" : "Add car"}
                        </h2>
                    </div>

                    <button
                        type="button"
                        aria-label="Close editor"
                        onClick={handleClose}
                        disabled={isSaving}
                        className="grid size-10 cursor-pointer place-items-center rounded-xl
                            border border-admin-border hover:bg-admin-bg
                            disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <X size={18} />
                    </button>
                </header>

                {/* Form Content */}
                <div className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain p-5 sm:p-7">
                    {/* Model Details */}
                    <fieldset
                        disabled={isSaving}
                        className="min-w-0 space-y-4 disabled:opacity-70"
                    >
                        <legend className="mb-4 font-semibold">
                            Model details
                        </legend>

                        {fields.map(({ key, label, placeholder }) => (
                            <div key={key}>
                                <label
                                    htmlFor={key}
                                    className="mb-2 block text-sm font-medium"
                                >
                                    {label}
                                </label>

                                <input
                                    id={key}
                                    required
                                    value={values[key]}
                                    placeholder={placeholder}
                                    maxLength={key === "name" ? 150 : undefined}
                                    aria-invalid={Boolean(errors[key])}
                                    aria-describedby={
                                        errors[key]
                                            ? `${key}-error`
                                            : undefined
                                    }
                                    onChange={(event) => {
                                        const value = event.target.value;

                                        setValues((prev) => ({
                                            ...prev,
                                            [key]: value,
                                        }));

                                        setErrors((prev) => ({
                                            ...prev,
                                            [key]: undefined,
                                        }));

                                        setSaveError(null);
                                    }}
                                    className="h-11 w-full rounded-xl border border-admin-border
                                        bg-admin-card px-3.5 outline-none placeholder:text-admin-muted/80
                                        focus:border-admin-primary focus:ring-3 focus:ring-admin-primary/10
                                        aria-invalid:border-admin-danger sm:text-sm"
                                />

                                {errors[key] && (
                                    <p
                                        id={`${key}-error`}
                                        role="alert"
                                        className="mt-1.5 text-xs text-admin-danger"
                                    >
                                        {errors[key]}
                                    </p>
                                )}
                            </div>
                        ))}
                    </fieldset>

                    {/* Media */}
                    <fieldset
                        disabled={isSaving}
                        className="min-w-0 space-y-3 disabled:opacity-70"
                    >
                        <legend className="mb-4 font-semibold">
                            Media
                        </legend>

                        {media.map(({ key, label }) => (
                            <CarMediaField
                                key={key}
                                label={label}
                                kind={key}
                                value={values[key]}
                                error={errors[key]}
                                onChange={(file) => selectMedia(key, file)}
                                onResult={(valid) => {
                                    setPending((prev) => ({
                                        ...prev,
                                        [key]: false,
                                    }));

                                    setErrors((prev) => ({
                                        ...prev,
                                        [key]: valid
                                            ? undefined
                                            : "Preview failed. Choose another file.",
                                    }));
                                }}
                            />
                        ))}

                        <p className="text-xs leading-relaxed text-admin-muted">
                            Maximum file size is 4 MiB per upload.
                        </p>
                    </fieldset>
                </div>

                {/* Footer */}
                <footer className="shrink-0 border-t border-admin-border bg-admin-bg px-5 py-4 sm:px-7" >
                    {saveError && (
                        <div
                            role="alert"
                            className="mb-4 flex items-start gap-2.5 rounded-xl border border-admin-danger/15 bg-admin-danger/5
                                px-4 py-3 text-sm text-admin-danger"
                        >
                            <AlertCircle
                                size={17}
                                strokeWidth={1.8}
                                className="mt-0.5 shrink-0"
                            />
                            <p>{saveError}</p>
                        </div>
                    )}

                    {canManageContent ? (
                        <p className="mb-3 text-xs text-admin-muted">
                            {car
                                ? car.isPublished
                                    ? "Changes will be reflected on the website after saving."
                                    : "Changes will be saved to this draft."
                                : "New cars are saved as drafts until published."}
                        </p>
                    ) : (
                        <DemoNotice className="mb-3">
                            You can edit details and preview media locally.
                            Uploading and saving are disabled.
                        </DemoNotice>
                    )}

                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={isSaving}
                            className="h-11 cursor-pointer rounded-xl border border-admin-border bg-admin-card px-4
                                text-sm font-medium hover:bg-admin-sidebar disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={!canManageContent || checking || isSaving}
                            title={
                                !canManageContent
                                    ? "Saving cars is disabled in demo mode"
                                    : undefined
                            }
                            className="flex h-11 cursor-pointer items-center justify-center
                                gap-2 rounded-xl bg-admin-primary px-5 text-sm
                                font-medium text-white transition-colors duration-200
                                enabled:hover:bg-admin-primary-hover
                                disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {(isSaving || checking) && (
                                <LoaderCircle
                                    size={17}
                                    strokeWidth={1.8}
                                    className="motion-safe:animate-spin"
                                />
                            )}

                            {isSaving
                                ? "Saving…"
                                : checking
                                    ? "Checking media…"
                                    : car
                                        ? "Save changes"
                                        : "Save draft"}
                        </button>
                    </div>
                </footer>
            </form>
        </dialog>
    );
};
