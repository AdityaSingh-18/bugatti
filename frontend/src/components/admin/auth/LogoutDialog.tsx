import {
    useEffect,
    useId,
    useRef,
    useState,
} from "react";

import {
    LoaderCircle,
    LogOut,
    X,
} from "lucide-react";

import { useAuth } from "../../../hooks/useAuth";

type Props = {
    onClose: () => void;
};

export const LogoutDialog = ({ onClose }: Props) => {
    const dialogRef = useRef<HTMLDialogElement>(null);

    const titleId = useId();
    const descriptionId = useId();

    const {
        user,
        signOut,
        isSigningOut,
    } = useAuth();

    const [error, setError] = useState<string | null>(null);

    // Open confirmation dialog
    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog)  return;

        dialog.showModal();

        return () => {
            dialog.close();
        };
    }, []);

    // Close confirmation dialog
    const handleClose = () => {
        if (isSigningOut)  return;

        onClose();
    };

    // Sign out of the current session
    const handleLogout = async () => {
        if (isSigningOut)  return;

        setError(null);

        try {
            await signOut();
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to sign out. Please try again."
            );
        }
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            onCancel={(event) => {
                event.preventDefault();
                handleClose();
            }}
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    handleClose();
                }
            }}
            className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-115 rounded-2xl border border-admin-border 
                bg-admin-card p-0 text-admin-text shadow-xl outline-none backdrop:bg-black/25 backdrop:backdrop-blur-sm
                motion-safe:transition-all motion-safe:duration-200 motion-safe:starting:scale-95 motion-safe:starting:opacity-0"
        >
            <div>
                {/* Dialog content */}
                <div className="p-6 sm:p-7">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex size-12 items-center justify-center rounded-2xl bg-admin-primary-light 
                            text-admin-primary"
                        >
                            <LogOut size={23} strokeWidth={1.7} />
                        </div>

                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={isSigningOut}
                            aria-label="Close dialog"
                            className="flex size-9 cursor-pointer items-center justify-center rounded-xl 
                                text-admin-muted transition-colors duration-200 hover:bg-admin-bg
                                hover:text-admin-text disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <X size={19} strokeWidth={1.7} />
                        </button>
                    </div>

                    {/* Confirmation */}
                    <h2
                        id={titleId}
                        className="mt-5 text-xl font-semibold tracking-tight text-admin-text"
                    >
                        Sign out of your account?
                    </h2>

                    <p
                        id={descriptionId}
                        className="mt-2 text-sm leading-relaxed text-admin-muted"
                    >
                        You will need to sign in again to access your dashboard.
                        Any unsaved changes may be lost.
                    </p>

                    {/* Current account */}
                    <div className="mt-5 rounded-xl border border-admin-border bg-admin-bg px-4 py-3.5">
                        <p className="text-xs text-admin-muted">
                            Signed in as
                        </p>

                        <p className="mt-1 break-all text-sm font-medium text-admin-text">
                            {user?.email}
                        </p>
                    </div>

                    {/* Logout error */}
                    {error && (
                        <div
                            role="alert"
                            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] 
                                text-red-700"
                        >
                            {error}
                        </div>
                    )}
                </div>

                {/* Dialog actions */}
                <div className="flex items-center justify-end gap-3 border-t border-admin-border bg-admin-bg/60
                    px-6 py-4 sm:px-7"
                >
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={isSigningOut}
                        className="h-10 cursor-pointer rounded-xl border border-admin-border bg-admin-card px-5 
                            text-sm font-medium text-admin-text transition-colors duration-200 hover:bg-admin-sidebar
                            disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={handleLogout}
                        disabled={isSigningOut}
                        className="flex h-10 min-w-29 cursor-pointer items-center justify-center gap-2 
                            rounded-xl bg-admin-primary px-5 text-sm font-medium text-white transition-colors
                            duration-200 hover:bg-admin-primary-hover disabled:cursor-not-allowed disabled:opacity-65"
                    >
                        {isSigningOut ? (
                            <>
                                <LoaderCircle
                                    size={16}
                                    strokeWidth={2}
                                    className="animate-spin"
                                />
                                Signing out...
                            </>
                        ) : (
                            <>
                                <LogOut size={16} strokeWidth={1.8} />
                                Sign out
                            </>
                        )}
                    </button>
                </div>
            </div>
        </dialog>
    );
};
