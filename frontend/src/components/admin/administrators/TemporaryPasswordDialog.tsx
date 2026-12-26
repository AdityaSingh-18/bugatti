import {
    useEffect,
    useRef,
    useState,
} from "react";

import {
    Check,
    Copy,
    Eye,
    EyeOff,
    KeyRound,
    TriangleAlert,
} from "lucide-react";

import type { AdministratorCredentials } from "../../../types/administrator";

type Props = {
    credentials: AdministratorCredentials;
    mode: "created" | "reset";
    onClose: () => void;
};

export const TemporaryPasswordDialog = ({
    credentials,
    mode,
    onClose,
}: Props) => {
    const dialogRef = useRef<HTMLDialogElement>(null);

    const [isVisible, setIsVisible] = useState(false);
    const [isCopied, setIsCopied] = useState(false);
    const [copyError, setCopyError] = useState(false);
    const [acknowledged, setAcknowledged] = useState(false);

    const {
        administrator,
        temporaryPassword,
    } = credentials;

    useEffect(() => {
        const dialog = dialogRef.current;

        dialog?.showModal();

        return () => dialog?.close();
    }, []);

    // Copy temporary password
    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(
                temporaryPassword
            );

            setIsCopied(true);
            setCopyError(false);
        } catch {
            setIsCopied(false);
            setCopyError(true);
        }
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="temporary-password-title"
            onCancel={(event) => {
                event.preventDefault();

                if (acknowledged) {
                    onClose();
                }
            }}
            className="m-auto w-[calc(100%-2rem)] max-w-[480px] max-h-[90dvh] overflow-y-auto rounded-2xl border 
                border-admin-border bg-admin-card text-admin-text shadow-2xl backdrop:bg-black/30 backdrop:backdrop-blur-sm"
        >
            <div className="p-6">
                <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-admin-primary-light 
                    text-admin-primary"
                >
                    <KeyRound size={23} strokeWidth={1.7} />
                </div>

                <h2
                    id="temporary-password-title"
                    className="text-xl font-semibold tracking-tight"
                >
                    {mode === "created"
                        ? "Administrator created"
                        : "Password reset successfully"}
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-admin-muted">
                    Share these credentials securely with the administrator.
                </p>

                {/* Account details */}
                <div className="mt-5 rounded-xl border border-admin-border bg-admin-bg px-4 py-3.5">
                    <p className="break-words text-sm font-medium">
                        {administrator.name}
                    </p>

                    <p className="mt-1 break-all text-[13px] text-admin-muted">
                        {administrator.email}
                    </p>
                </div>

                {/* Temporary password */}
                <div className="mt-5">
                    <label
                        htmlFor="temporary-password"
                        className="mb-2 block text-sm font-medium"
                    >
                        Temporary password
                    </label>

                    <div className="flex items-center gap-2 rounded-xl border border-admin-border bg-admin-bg px-3 py-2">
                        <input
                            id="temporary-password"
                            type={isVisible ? "text" : "password"}
                            value={temporaryPassword}
                            readOnly
                            autoComplete="off"
                            onFocus={(event) => event.target.select()}
                            className="min-w-0 flex-1 bg-transparent font-mono text-sm outline-none"
                        />

                        <button
                            type="button"
                            onClick={() => setIsVisible(!isVisible)}
                            aria-label={isVisible
                                ? "Hide password"
                                : "Show password"}
                            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg 
                                text-admin-muted transition-colors hover:bg-admin-card hover:text-admin-text"
                        >
                            {isVisible
                                ? <EyeOff size={17} />
                                : <Eye size={17} />}
                        </button>

                        <button
                            type="button"
                            onClick={handleCopy}
                            aria-label="Copy temporary password"
                            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg 
                                bg-admin-primary-light text-admin-primary transition-colors hover:bg-admin-primary hover:text-white"
                        >
                            {isCopied
                                ? <Check size={17} />
                                : <Copy size={17} />}
                        </button>
                    </div>

                    <div aria-live="polite">
                        {isCopied && (
                            <p className="mt-2 text-xs text-admin-primary">
                                Password copied to clipboard.
                            </p>
                        )}

                        {copyError && (
                            <p className="mt-2 text-xs text-admin-danger">
                                Unable to copy automatically. Use the visibility button to reveal and copy the password manually.
                            </p>
                        )}
                    </div>
                </div>

                {/* Security notice */}
                <div className="mt-5 flex items-start gap-3 rounded-xl bg-admin-peach p-4 text-[#92633D]">
                    <TriangleAlert
                        size={18}
                        strokeWidth={1.8}
                        className="mt-0.5 shrink-0"
                    />

                    <p className="text-[13px] leading-relaxed">
                        This password is shown only once. If you lose it, you will need to generate a new temporary password.
                    </p>
                </div>

                <label className="mt-5 flex cursor-pointer items-start gap-2.5">
                    <input
                        type="checkbox"
                        checked={acknowledged}
                        onChange={(event) =>
                            setAcknowledged(event.target.checked)
                        }
                        className="mt-0.5 size-4 shrink-0 cursor-pointer accent-admin-primary"
                    />

                    <span className="text-[13px] leading-relaxed text-admin-muted">
                        I have saved or securely shared the temporary password.
                    </span>
                </label>
            </div>

            <div className="border-t border-admin-border px-6 py-4">
                <button
                    type="button"
                    onClick={onClose}
                    disabled={!acknowledged}
                    className="w-full cursor-pointer rounded-xl bg-admin-primary py-3 text-sm font-medium 
                        text-white transition-colors hover:bg-admin-primary-hover disabled:cursor-not-allowed
                        disabled:opacity-45"
                >
                    Done
                </button>
            </div>
        </dialog>
    );
};
