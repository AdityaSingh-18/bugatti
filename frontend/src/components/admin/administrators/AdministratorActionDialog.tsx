import {
    useEffect,
    useRef,
    useState,
} from "react";

import {
    KeyRound,
    LoaderCircle,
    LogOut,
    Trash2,
    UserRoundCheck,
    UserRoundX,
    X,
    type LucideIcon,
} from "lucide-react";

import type {
    AdministratorAction,
    SelectedAdministratorAction,
} from "../../../types/administrator";

type Props = {
    selection: SelectedAdministratorAction;
    onClose: () => void;
    onConfirm: () => Promise<void>;
};

type ActionConfig = {
    title: string;
    description: string;
    confirmLabel: string;
    loadingLabel: string;
    icon: LucideIcon;
    iconStyle: string;
    buttonStyle: string;
};

const actionConfig: Record<AdministratorAction, ActionConfig> = {
    suspend: {
        title: "Suspend administrator?",
        description:
            "This administrator will be signed out of all devices and will lose access to the CMS until you reactivate their account.",
        confirmLabel: "Suspend account",
        loadingLabel: "Suspending...",
        icon: UserRoundX,
        iconStyle: "bg-admin-peach text-[#92633D]",
        buttonStyle: "bg-[#99663D] hover:bg-[#815431]",
    },

    reactivate: {
        title: "Reactivate administrator?",
        description:
            "This administrator will be able to sign in again and access the website content management tools.",
        confirmLabel: "Reactivate account",
        loadingLabel: "Reactivating...",
        icon: UserRoundCheck,
        iconStyle: "bg-admin-primary-light text-admin-primary",
        buttonStyle: "bg-admin-primary hover:bg-admin-primary-hover",
    },

    "reset-password": {
        title: "Reset administrator password?",
        description:
            "A new temporary password will be generated. The current password will stop working and all existing sessions will be revoked.",
        confirmLabel: "Reset password",
        loadingLabel: "Resetting...",
        icon: KeyRound,
        iconStyle: "bg-admin-lavender text-[#70618F]",
        buttonStyle: "bg-admin-primary hover:bg-admin-primary-hover",
    },

    "revoke-sessions": {
        title: "Revoke all sessions?",
        description:
            "This administrator will be signed out of all devices. They can sign in again using their existing password.",
        confirmLabel: "Revoke sessions",
        loadingLabel: "Revoking...",
        icon: LogOut,
        iconStyle: "bg-admin-peach text-[#92633D]",
        buttonStyle: "bg-admin-primary hover:bg-admin-primary-hover",
    },

    delete: {
        title: "Delete administrator?",
        description:
            "This account and its login credentials will be permanently removed. Existing website content will remain unchanged. This action cannot be undone.",
        confirmLabel: "Delete account",
        loadingLabel: "Deleting...",
        icon: Trash2,
        iconStyle: "bg-admin-rose text-admin-danger",
        buttonStyle: "bg-[#B34F4A] hover:bg-[#9D403C]",
    },
};

export const AdministratorActionDialog = ({
    selection,
    onClose,
    onConfirm,
}: Props) => {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const cancelRef = useRef<HTMLButtonElement>(null);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const { administrator, action } = selection;

    const config = actionConfig[action];
    const Icon = config.icon;

    useEffect(() => {
        const dialog = dialogRef.current;

        dialog?.showModal();

        cancelRef.current?.focus();

        return () => dialog?.close();
    }, []);

    // Execute confirmed action
    const handleConfirm = async () => {
        if (isSubmitting) return;

        setIsSubmitting(true);
        setError(null);

        try {
            await onConfirm();
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to complete this action."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="administrator-action-title"
            aria-describedby="administrator-action-description"
            onCancel={(event) => {
                event.preventDefault();

                if (!isSubmitting) {
                    onClose();
                }
            }}
            className="m-auto w-[calc(100%-2rem)] max-w-[460px] max-h-[90dvh] overflow-y-auto rounded-2xl 
                border border-admin-border bg-admin-card text-admin-text shadow-2xl
                backdrop:bg-black/30 backdrop:backdrop-blur-sm"
        >
            <div className="p-6 sm:p-7">
                {/* Header */}
                <div className="flex items-start justify-between">
                    <div className={`flex size-12 items-center justify-center rounded-2xl ${config.iconStyle}`}>
                        <Icon size={23} strokeWidth={1.7} />
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        aria-label="Close confirmation"
                        className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-admin-muted
                            transition-colors hover:bg-admin-sidebar hover:text-admin-text disabled:cursor-not-allowed"
                    >
                        <X size={18} strokeWidth={1.8} />
                    </button>
                </div>

                {/* Confirmation message */}
                <h2
                    id="administrator-action-title"
                    className="mt-5 text-xl font-semibold tracking-tight"
                >
                    {config.title}
                </h2>

                <p
                    id="administrator-action-description"
                    className="mt-2.5 text-sm leading-relaxed text-admin-muted"
                >
                    {config.description}
                </p>

                {/* Administrator details */}
                <div className="mt-5 flex items-center gap-3.5 rounded-xl border border-admin-border bg-admin-bg px-4 py-3.5">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-admin-primary-light 
                        text-sm font-semibold text-admin-primary"
                    >
                        {Array.from(administrator.name)[0]?.toUpperCase()}
                    </div>

                    <div className="min-w-0">
                        <p className="break-words text-sm font-semibold text-admin-text">
                            {administrator.name}
                        </p>

                        <p className="mt-0.5 break-all text-[13px] text-admin-muted">
                            {administrator.email}
                        </p>
                    </div>
                </div>

                {/* Error message */}
                {error && (
                    <p
                        role="alert"
                        className="mt-4 rounded-xl bg-admin-rose px-4 py-3 text-[13px] leading-relaxed text-admin-danger"
                    >
                        {error}
                    </p>
                )}
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-admin-border px-6 py-4 sm:px-7">
                <button
                    ref={cancelRef}
                    type="button"
                    onClick={onClose}
                    disabled={isSubmitting}
                    className="cursor-pointer rounded-xl border border-admin-border px-5 py-2.5 text-sm 
                        font-medium text-admin-text transition-colors duration-200 hover:bg-admin-sidebar
                        disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Cancel
                </button>

                <button
                    type="button"
                    onClick={handleConfirm}
                    disabled={isSubmitting}
                    className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-2.5 
                        text-sm font-medium text-white transition-colors duration-200
                        disabled:cursor-not-allowed disabled:opacity-60 ${config.buttonStyle}`}
                >
                    {isSubmitting && (
                        <LoaderCircle
                            size={16}
                            className="animate-spin"
                        />
                    )}

                    {isSubmitting
                        ? config.loadingLabel
                        : config.confirmLabel}
                </button>
            </div>
        </dialog>
    );
};
