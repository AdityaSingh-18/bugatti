import {
    useState,
    type FormEvent,
} from "react";

import {
    AlertCircle,
    ArrowRight,
    Check,
    LoaderCircle,
    ShieldCheck,
} from "lucide-react";

import { PasswordField } from "./PasswordField";

import { changeAccountPassword } from "../../../services/account.service";

type Props = {
    mode: "required" | "settings";
    disabled?: boolean;
    onSubmittingChange?: (value: boolean) => void;
};

export const ChangePasswordForm = ({
    mode,
    disabled = false,
    onSubmittingChange,
}: Props) => {
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const isRequired = mode === "required";

    // Password requirements
    const hasValidLength =
        newPassword.length >= 12 &&
        newPassword.length <= 128 &&
        newPassword.trim().length > 0;

    const isDifferentPassword =
        currentPassword.length > 0 &&
        newPassword.length > 0 &&
        currentPassword !== newPassword;

    const passwordsMatch =
        confirmPassword.length > 0 &&
        newPassword === confirmPassword;

    const requirements = [
        {
            label: "At least 12 characters",
            satisfied: hasValidLength,
        },
        {
            label: isRequired
                ? "Different from your temporary password"
                : "Different from your current password",
            satisfied: isDifferentPassword,
        },
        {
            label: "Both passwords match",
            satisfied: passwordsMatch,
        },
    ];

    const isFormValid =
        currentPassword.length > 0 &&
        hasValidLength &&
        isDifferentPassword &&
        passwordsMatch;

    const isDisabled = disabled || isSubmitting;

    // Submit password change
    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (isDisabled || !isFormValid) return;

        setError(null);
        setIsSubmitting(true);
        onSubmittingChange?.(true);

        try {
            await changeAccountPassword({
                currentPassword,
                newPassword,
            });

            // Clear sensitive form values
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");

            // All database sessions have been revoked.
            // Reload authentication from the login page.
            window.location.replace("/login?passwordChanged=1");
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to change your password. Please try again."
            );

            setIsSubmitting(false);
            onSubmittingChange?.(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-4"
        >
            {/* Current password */}
            <PasswordField
                id="current-password"
                label={isRequired
                    ? "Temporary password"
                    : "Current password"}
                value={currentPassword}
                placeholder={isRequired
                    ? "Enter your temporary password"
                    : "Enter your current password"}
                autoComplete="current-password"
                disabled={isDisabled}
                onChange={(value) => {
                    setCurrentPassword(value);
                    setError(null);
                }}
            />

            {/* New password */}
            <PasswordField
                id="new-password"
                label="New password"
                value={newPassword}
                placeholder="Create a new password"
                autoComplete="new-password"
                disabled={isDisabled}
                onChange={(value) => {
                    setNewPassword(value);
                    setError(null);
                }}
            />

            {/* Confirm password */}
            <PasswordField
                id="confirm-password"
                label="Confirm new password"
                value={confirmPassword}
                placeholder="Re-enter your new password"
                autoComplete="new-password"
                disabled={isDisabled}
                onChange={(value) => {
                    setConfirmPassword(value);
                    setError(null);
                }}
            />

            {/* Password requirements */}
            <div className="space-y-2 rounded-xl border border-admin-border bg-admin-sidebar/60 px-4 py-3.5">
                {requirements.map((requirement) => (
                    <div
                        key={requirement.label}
                        className="flex items-center gap-2.5"
                    >
                        <span
                            aria-hidden="true"
                            className={`flex size-4 shrink-0 items-center justify-center
                                rounded-full transition-colors duration-200
                                ${requirement.satisfied
                                    ? "bg-admin-primary text-white"
                                    : "border border-admin-border bg-admin-card"
                                }`}
                        >
                            {requirement.satisfied && (
                                <Check size={10} strokeWidth={3} />
                            )}
                        </span>

                        <span
                            className={`text-xs transition-colors duration-200
                                ${requirement.satisfied
                                    ? "font-medium text-admin-primary"
                                    : "text-admin-muted"
                                }`}
                        >
                            <span className="sr-only">
                                {requirement.satisfied
                                    ? "Requirement met. "
                                    : "Requirement pending. "}
                            </span>

                            {requirement.label}
                        </span>
                    </div>
                ))}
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

            {/* Submit button */}
            <button
                type="submit"
                disabled={isDisabled || !isFormValid}
                className={`group flex min-h-11 cursor-pointer items-center
                    justify-center gap-2.5 rounded-xl bg-admin-primary
                    px-5 py-3 text-sm font-medium text-white shadow-sm
                    transition-all duration-200 hover:bg-admin-primary-hover
                    disabled:cursor-not-allowed disabled:opacity-45
                    ${isRequired ? "w-full" : "w-full sm:w-fit"}`}
            >
                {isSubmitting ? (
                    <>
                        <LoaderCircle
                            size={17}
                            className="animate-spin"
                        />
                        Updating password...
                    </>
                ) : (
                    <>
                        {isRequired
                            ? "Set new password"
                            : "Change password"}

                        <ArrowRight
                            size={17}
                            strokeWidth={1.8}
                            className="transition-transform duration-200 motion-safe:group-hover:translate-x-0.5"
                        />
                    </>
                )}
            </button>

            {/* Session information */}
            <div className={`flex items-start gap-2 text-admin-muted ${isRequired ? "justify-center" : ""}`}>
                <ShieldCheck
                    size={15}
                    strokeWidth={1.7}
                    className="mt-0.5 shrink-0"
                />

                <p className="text-xs leading-relaxed">
                    Changing your password will sign you out of all devices.
                </p>
            </div>
        </form>
    );
};
