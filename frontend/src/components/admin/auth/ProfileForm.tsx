import {
    useState,
    type FormEvent,
} from "react";

import {
    AlertCircle,
    LoaderCircle,
    LockKeyhole,
    Mail,
    Save,
    ShieldCheck,
    UserRound,
} from "lucide-react";

import { useAuth } from "../../../hooks/useAuth";

import { updateAccountProfile } from "../../../services/account.service";

import { notify } from "../../../lib/toast";

type Props = {
    disabled?: boolean;
    onSubmittingChange?: (value: boolean) => void;
};

// Generate profile initials
const getInitials = (name: string) => {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => Array.from(word)[0] ?? "")
        .join("")
        .toUpperCase();
};

export const ProfileForm = ({
    disabled = false,
    onSubmittingChange,
}: Props) => {
    const {
        user,
        isSuperAdmin,
        canChangePassword,
        mustChangePassword,
        updateProfileName,
    } = useAuth();

    const [draftName, setDraftName] = useState<string | null>(null);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (!user || !canChangePassword || mustChangePassword) {
        return null;
    }

    const name = draftName ?? user.name;

    const normalizedName = name.trim().normalize("NFC");

    const hasChanges = normalizedName !== user.name;

    const isDisabled = disabled || isSubmitting;

    // Reset unsaved changes
    const handleCancel = () => {
        setDraftName(null);
        setError(null);
    };

    // Update authenticated user profile
    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (isDisabled || !hasChanges) return;

        if (!normalizedName) {
            setError("Please enter your full name.");
            return;
        }

        if (normalizedName.length > 100) {
            setError("Name cannot exceed 100 characters.");
            return;
        }

        const hasControlCharacters = Array.from(normalizedName).some(
            (character) => {
                const code = character.charCodeAt(0);

                return code < 32 || code === 127;
            }
        );

        if (hasControlCharacters) {
            setError("Name contains invalid characters.");
            return;
        }

        setError(null);
        setIsSubmitting(true);
        onSubmittingChange?.(true);

        try {
            const profile = await updateAccountProfile({
                name: normalizedName,
            });

            updateProfileName(
                profile.id,
                profile.name
            );

            setDraftName(null);

            notify.success(
                "Profile updated",
                "Your display name has been saved successfully."
            );
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to update your profile."
            );
        } finally {
            setIsSubmitting(false);
            onSubmittingChange?.(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            {/* Profile identity */}
            <div className="flex items-center gap-4 rounded-2xl border border-admin-border bg-admin-bg p-4 sm:p-5">
                <div
                    aria-hidden="true"
                    className="flex size-15 shrink-0 items-center justify-center rounded-full 
                        bg-admin-primary-light  text-xl font-semibold tracking-wide text-admin-primary"
                >
                    {getInitials(user.name)}
                </div>

                <div className="min-w-0 flex-1">
                    <h3
                        title={user.name}
                        className="truncate text-base font-semibold tracking-tight text-admin-text"
                    >
                        {user.name}
                    </h3>

                    <p
                        title={user.email}
                        className="mt-1 truncate text-[13px] text-admin-muted"
                    >
                        {user.email}
                    </p>

                    <span
                        className={`mt-2 inline-flex items-center gap-1.5
                            rounded-full px-2.5 py-1 text-[11px] font-medium
                            ${isSuperAdmin
                                ? "bg-admin-lavender text-[#70618F]"
                                : "bg-admin-primary-light text-admin-primary"
                            }`}
                    >
                        <ShieldCheck size={13} strokeWidth={1.8} />

                        {isSuperAdmin ? "Super Admin" : "Admin"}
                    </span>
                </div>
            </div>

            {/* Profile fields */}
            <div className="mt-6 space-y-5">
                {/* Display name */}
                <div>
                    <div className="mb-2 flex items-center justify-between">
                        <label
                            htmlFor="profile-name"
                            className="text-[13px] font-medium text-admin-text"
                        >
                            Full name
                        </label>

                        <span className="text-[11px] tabular-nums text-admin-muted">
                            {name.length}/100
                        </span>
                    </div>

                    <div className="relative">
                        <UserRound
                            size={17}
                            strokeWidth={1.7}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-admin-muted"
                        />

                        <input
                            id="profile-name"
                            name="name"
                            type="text"
                            autoComplete="name"
                            value={name}
                            onChange={(event) => {
                                setDraftName(event.target.value);
                                setError(null);
                            }}
                            placeholder="Enter your full name"
                            maxLength={100}
                            disabled={isDisabled}
                            required
                            className="h-11 w-full rounded-xl border
                                border-admin-border bg-admin-card pl-10 pr-4
                                text-sm text-admin-text outline-none
                                transition-all duration-200
                                placeholder:text-admin-muted/60
                                focus:border-admin-primary focus:ring-3
                                focus:ring-admin-primary/10
                                disabled:cursor-not-allowed disabled:opacity-60"
                        />
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-admin-muted">
                        This name appears in your administrator profile.
                    </p>
                </div>

                {/* Email address */}
                <div>
                    <label
                        htmlFor="profile-email"
                        className="mb-2 block text-[13px] font-medium text-admin-text"
                    >
                        Email address
                    </label>

                    <div className="relative">
                        <Mail
                            size={17}
                            strokeWidth={1.7}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-admin-muted"
                        />

                        <input
                            id="profile-email"
                            type="email"
                            value={user.email}
                            readOnly
                            className="h-11 w-full rounded-xl border border-admin-border bg-admin-bg pl-10 pr-11
                                text-sm text-admin-muted outline-none focus-visible:ring-2 focus-visible:ring-admin-primary/20"
                        />

                        <LockKeyhole
                            size={15}
                            strokeWidth={1.7}
                            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-admin-muted"
                        />
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-admin-muted">
                        Your email address is used to sign in and cannot be changed here.
                    </p>
                </div>

                {/* Error message */}
                {error && (
                    <div
                        role="alert"
                        className="flex items-start gap-2.5 rounded-xl bg-admin-rose px-4 py-3 text-admin-danger"
                    >
                        <AlertCircle
                            size={17}
                            strokeWidth={1.8}
                            className="mt-0.5 shrink-0"
                        />

                        <p className="text-[13px] leading-relaxed">
                            {error}
                        </p>
                    </div>
                )}
            </div>

            {/* Form actions */}
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-admin-border pt-5">
                <button
                    type="submit"
                    disabled={
                        isDisabled ||
                        !hasChanges ||
                        !normalizedName
                    }
                    className="inline-flex cursor-pointer items-center
                        justify-center gap-2 rounded-xl bg-admin-primary
                        px-5 py-3 text-sm font-medium text-white shadow-sm
                        transition-all duration-200 hover:bg-admin-primary-hover
                        disabled:cursor-not-allowed disabled:opacity-45"
                >
                    {isSubmitting ? (
                        <LoaderCircle
                            size={16}
                            className="animate-spin"
                        />
                    ) : (
                        <Save size={16} strokeWidth={1.7} />
                    )}

                    {isSubmitting ? "Saving..." : "Save changes"}
                </button>

                {draftName !== null && name !== user.name && (
                    <button
                        type="button"
                        onClick={handleCancel}
                        disabled={isDisabled}
                        className="cursor-pointer rounded-xl border
                            border-admin-border px-5 py-3 text-sm font-medium
                            text-admin-muted transition-colors duration-200
                            hover:bg-admin-sidebar hover:text-admin-text
                            disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Cancel
                    </button>
                )}
            </div>
        </form>
    );
};
