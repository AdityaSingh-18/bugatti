import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import type { Car } from "../../../types/car";
import { CarMediaField } from "./CarMediaField";

type Props = {
    car: Car | null;
    cars: Car[];
    previewFile: (file: File) => string;
    onSave: (car: Car) => void;
    onCancel: () => void;
};

const fields = [
    { key: "name", label: "Model name", placeholder: "Bugatti Tourbillon" },
    { key: "text", label: "Description", placeholder: "A short line for the homepage" },
    { key: "imgAlt", label: "Image alt text", placeholder: "Describe what’s visible in the photo" },
] as const;

const media = [
    { key: "img", label: "Car image" },
    { key: "logo", label: "Model logo" },
    { key: "video", label: "Video" },
] as const;

type MediaKey = typeof media[number]["key"];
type Field = typeof fields[number]["key"] | MediaKey;
type Errors = Partial<Record<Field, string>>;

const normalize = (name: string) => name.trim().replace(/\s+/g, " ").toLowerCase();

export const CarForm = ({ car, cars, previewFile, onSave, onCancel }: Props) => {
    const dialog = useRef<HTMLDialogElement>(null);
    const [values, setValues] = useState<Car>(() => car ?? {
        id: cars.reduce((max, item) => Math.max(max, item.id), 0) + 1,
        name: "", text: "", imgAlt: "", img: "", logo: "", video: null,
        isPublished: false,
        displayOrder: cars.reduce((max, item) => Math.max(max, item.displayOrder), 0) + 1,
    });
    const [errors, setErrors] = useState<Errors>({});
    const [pending, setPending] = useState<Partial<Record<MediaKey, boolean>>>({});
    const checking = Object.values(pending).some(Boolean);

    useLayoutEffect(() => {
        const panel = dialog.current!;
        panel.showModal();
        panel.querySelector<HTMLInputElement>("#name")?.focus();
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            panel.animate([{ transform: "translateX(100%)" }, { transform: "translateX(0)" }],
                { duration: 260, easing: "cubic-bezier(.22,1,.36,1)" });
        }
        return () => panel.close();
    }, []);

    const selectMedia = (key: MediaKey, file: File | null) => {
        const supported = key === "video"
            ? ["video/mp4", "video/webm"]
            : ["image/avif", "image/jpeg", "image/png", "image/webp"];

        if (file && (!file.size || (file.type && !supported.includes(file.type)))) {
            setErrors((prev) => ({ ...prev, [key]: "Choose a non-empty file in a supported format." }));
            return;
        }

        const url = file ? previewFile(file) : null;
        setValues((prev) => ({ ...prev, [key]: url }));
        setErrors((prev) => ({ ...prev, [key]: undefined }));
        setPending((prev) => ({ ...prev, [key]: Boolean(file) }));
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (checking) return;
        const next: Errors = {};
        for (const { key, label } of fields) {
            if (!values[key].trim()) next[key] = `${label} is required.`;
        }
        if (cars.some((item) => item.id !== car?.id && normalize(item.name) === normalize(values.name))) {
            next.name = "A model with this name already exists.";
        }
        for (const { key, label } of media) {
            if (errors[key]) next[key] = errors[key];
            else if (key !== "video" && !values[key]) next[key] = `${label} is required.`;
        }
        setErrors(next);
        const first = Object.keys(next)[0];
        if (first) {
            dialog.current?.querySelector<HTMLElement>(`#${first}`)?.focus();
            return;
        }
        onSave({
            ...values,
            name: values.name.trim(),
            text: values.text.trim(),
            imgAlt: values.imgAlt.trim(),
        });
    };

    return (
        <dialog ref={dialog} aria-labelledby="editor-title"
            onCancel={(event) => { event.preventDefault(); onCancel(); }}
            className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-xl
                overflow-hidden border-0 bg-admin-card p-0 text-admin-text shadow-2xl
                backdrop:bg-admin-text/35 backdrop:backdrop-blur-sm">
            <form onSubmit={submit} noValidate className="flex h-full flex-col">
                <header className="flex shrink-0 items-center justify-between gap-4 border-b border-admin-border p-5 sm:px-7">
                    <div>
                        <p className="text-[11px] font-semibold tracking-[0.14em] text-admin-muted uppercase">Car collection</p>
                        <h2 id="editor-title" className="mt-1 text-2xl font-semibold tracking-tight">
                            {car ? "Edit car" : "Add car"}
                        </h2>
                    </div>
                    <button type="button" aria-label="Close editor" onClick={onCancel}
                        className="grid size-10 cursor-pointer place-items-center rounded-xl border border-admin-border hover:bg-admin-bg">
                        <X size={18} />
                    </button>
                </header>

                <div className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain p-5 sm:p-7">
                    <fieldset className="min-w-0 space-y-4">
                        <legend className="mb-4 font-semibold">Model details</legend>
                        {fields.map(({ key, label, placeholder }) => (
                            <div key={key}>
                                <label htmlFor={key} className="mb-2 block text-sm font-medium">{label}</label>
                                <input
                                    id={key}
                                    required
                                    value={values[key]}
                                    placeholder={placeholder}
                                    aria-invalid={Boolean(errors[key])}
                                    aria-describedby={errors[key] ? `${key}-error` : undefined}
                                    onChange={(event) => {
                                        const value = event.target.value;
                                        setValues((prev) => ({ ...prev, [key]: value }));
                                        setErrors((prev) => ({ ...prev, [key]: undefined }));
                                    }}
                                    className="h-11 w-full rounded-xl border border-admin-border bg-admin-card px-3.5
                                        outline-none placeholder:text-admin-muted/80 focus:border-admin-primary
                                        focus:ring-3 focus:ring-admin-primary/10 aria-invalid:border-admin-danger sm:text-sm"
                                />
                                {errors[key] && <p id={`${key}-error`} role="alert" className="mt-1.5 text-xs text-admin-danger">{errors[key]}</p>}
                            </div>
                        ))}
                    </fieldset>

                    <fieldset className="min-w-0 space-y-3">
                        <legend className="mb-4 font-semibold">Media</legend>
                        {media.map(({ key, label }) => (
                            <CarMediaField key={key} label={label} kind={key} value={values[key]}
                                error={errors[key]} onChange={(file) => selectMedia(key, file)}
                                onResult={(valid) => {
                                    setPending((prev) => ({ ...prev, [key]: false }));
                                    setErrors((prev) => ({ ...prev, [key]: valid ? undefined : "Preview failed. Choose another file." }));
                                }}
                            />
                        ))}
                    </fieldset>
                </div>

                <footer className="shrink-0 border-t border-admin-border bg-admin-bg px-5 py-4 sm:px-7">
                    <p className="mb-3 text-xs text-admin-muted">Changes reset when you leave or refresh this page.</p>
                    <div className="flex justify-end gap-3">
                        <button type="button" onClick={onCancel}
                            className="h-11 cursor-pointer rounded-xl border border-admin-border bg-admin-card px-4 text-sm font-medium hover:bg-admin-sidebar">
                            Cancel
                        </button>
                        <button type="submit" disabled={checking}
                            className="h-11 cursor-pointer rounded-xl bg-admin-primary px-5 text-sm font-medium text-white
                                hover:bg-admin-primary-hover disabled:cursor-wait disabled:opacity-60">
                            {checking ? "Checking media…" : car ? "Save changes" : "Save draft"}
                        </button>
                    </div>
                </footer>
            </form>
        </dialog>
    );
};
