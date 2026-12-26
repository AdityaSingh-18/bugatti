import {
    useEffect,
    useRef,
    useState,
    type FormEvent,
} from "react";

import {
    Info,
    LoaderCircle,
    Mail,
    UserRound,
    UserRoundPlus,
    X,
} from "lucide-react";

import { createAdministrator } from "../../../services/administrators.service";

import type { AdministratorCredentials } from "../../../types/administrator";

type Props = {
    onClose: () => void;
    onCreated: (credentials: AdministratorCredentials) => void;
};

export const AdministratorForm = ({
    onClose,
    onCreated,
}: Props) => {
    const dialogRef = useRef<HTMLDialogElement>(null);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");

    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const dialog = dialogRef.current;

        dialog?.showModal();

        return () => dialog?.close();
    }, []);

    // Create administrator
    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (isSubmitting)  return;

        const normalizedName = name.trim().normalize("NFC");
        const normalizedEmail = email.trim().toLowerCase();

        if (!normalizedName) {
            setError("Please enter an administrator name.");
            return;
        }

        if (normalizedName.length > 100) {
            setError("Name cannot exceed 100 characters.");
            return;
        }

        if (!normalizedEmail) {
            setError("Please enter an email address.");
            return;
        }

        setError(null);
        setIsSubmitting(true);

        try {
            const credentials = await createAdministrator({
                name: normalizedName,
                email: normalizedEmail,
            });

            onCreated(credentials);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to create administrator."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="administrator-form-title"
            onCancel={(event) => {
                event.preventDefault();

                if (!isSubmitting) {
                    onClose();
                }
            }}
            className="m-auto w-[calc(100%-2rem)] max-w-[480px] max-h-[90dvh]
                overflow-y-auto rounded-2xl border border-admin-border
                bg-admin-card text-admin-text shadow-2xl
                backdrop:bg-black/30 backdrop:backdrop-blur-sm"
        >
            <form onSubmit={handleSubmit}>
                {/* Header */}
                <div className="flex items-start justify-between gap-4 px-6 pt-6">
                    <div className="flex items-center gap-3.5">
                        <div className="flex size-11 shrink-0 items-center justify-center
                            rounded-xl bg-admin-primary-light text-admin-primary"
                        >
                            <UserRoundPlus size={21} strokeWidth={1.7} />
                        </div>

                        <div>
                            <h2
                                id="administrator-form-title"
                                className="text-lg font-semibold tracking-tight"
                            >
                                Add administrator
                            </h2>

                            <p className="mt-0.5 text-xs text-admin-muted">
                                Give someone access to your CMS.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        aria-label="Close dialog"
                        className="flex size-8 shrink-0 cursor-pointer items-center justify-center
                            rounded-lg text-admin-muted transition-colors hover:bg-admin-sidebar
                            hover:text-admin-text disabled:cursor-not-allowed"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Form fields */}
                <div className="space-y-5 px-6 py-6">
                    <div>
                        <label
                            htmlFor="administrator-name"
                            className="mb-2 block text-sm font-medium"
                        >
                            Full name
                        </label>

                        <div className="relative">
                            <UserRound
                                size={17}
                                strokeWidth={1.7}
                                className="pointer-events-none absolute left-3.5 top-1/2
                                    -translate-y-1/2 text-admin-muted"
                            />

                            <input
                                id="administrator-name"
                                type="text"
                                value={name}
                                onChange={(event) => {
                                    setName(event.target.value);
                                    setError(null);
                                }}
                                placeholder="Enter full name"
                                maxLength={100}
                                autoComplete="off"
                                disabled={isSubmitting}
                                required
                                className="h-11 w-full rounded-xl border border-admin-border
                                    bg-admin-bg pl-10 pr-4 text-sm outline-none
                                    placeholder:text-admin-muted/60 transition-all
                                    focus:border-admin-primary focus:ring-3
                                    focus:ring-admin-primary/10"
                            />
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="administrator-email"
                            className="mb-2 block text-sm font-medium"
                        >
                            Email address
                        </label>

                        <div className="relative">
                            <Mail
                                size={17}
                                strokeWidth={1.7}
                                className="pointer-events-none absolute left-3.5 top-1/2
                                    -translate-y-1/2 text-admin-muted"
                            />

                            <input
                                id="administrator-email"
                                type="email"
                                value={email}
                                onChange={(event) => {
                                    setEmail(event.target.value);
                                    setError(null);
                                }}
                                placeholder="name@example.com"
                                maxLength={254}
                                autoComplete="off"
                                disabled={isSubmitting}
                                required
                                className="h-11 w-full rounded-xl border border-admin-border
                                    bg-admin-bg pl-10 pr-4 text-sm outline-none
                                    placeholder:text-admin-muted/60 transition-all
                                    focus:border-admin-primary focus:ring-3
                                    focus:ring-admin-primary/10"
                            />
                        </div>
                    </div>

                    {/* Account information */}
                    <div className="flex items-start gap-3 rounded-xl bg-admin-primary-light p-4">
                        <Info
                            size={17}
                            strokeWidth={1.8}
                            className="mt-0.5 shrink-0 text-admin-primary"
                        />

                        <p className="text-[13px] leading-relaxed text-admin-primary">
                            A temporary password will be generated automatically.
                            The administrator must change it on their first login.
                        </p>
                    </div>

                    {error && (
                        <p
                            role="alert"
                            className="rounded-xl bg-admin-rose px-4 py-3 text-sm text-admin-danger"
                        >
                            {error}
                        </p>
                    )}
                </div>

                {/* Footer */}
                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-admin-border px-6 py-4">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="cursor-pointer rounded-xl border border-admin-border
                            px-5 py-2.5 text-sm font-medium transition-colors
                            hover:bg-admin-sidebar disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex cursor-pointer items-center justify-center gap-2
                            rounded-xl bg-admin-primary px-5 py-2.5 text-sm font-medium
                            text-white transition-colors hover:bg-admin-primary-hover
                            disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSubmitting && (
                            <LoaderCircle
                                size={16}
                                className="animate-spin"
                            />
                        )}

                        {isSubmitting
                            ? "Creating..."
                            : "Create administrator"}
                    </button>
                </div>
            </form>
        </dialog>
    );
};
