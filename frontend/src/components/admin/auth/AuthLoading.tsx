import {
    LoaderCircle,
    RefreshCw,
} from "lucide-react";

type Props = {
    error?: string | null;
    onRetry?: () => void;
};

export const AuthLoading = ({
    error,
    onRetry,
}: Props) => {
    return (
        <main className="flex min-h-dvh items-center justify-center bg-admin-bg px-6 text-admin-text">
            <div className="w-full max-w-sm text-center">
                {/* Brand identity */}
                <h1 className="text-2xl font-bold tracking-[5px] text-admin-text">
                    BUGATTI
                </h1>

                {error ? (
                    <div className="mt-6" role="alert">
                        <h2 className="text-base font-semibold text-admin-text">
                            Unable to verify session
                        </h2>

                        <p className="mt-2 text-sm leading-relaxed text-admin-muted">
                            {error}
                        </p>

                        {onRetry && (
                            <button
                                type="button"
                                onClick={onRetry}
                                className="mt-5 inline-flex cursor-pointer items-center justify-center gap-2 
                                    rounded-xl bg-admin-primary px-5 py-2.5 text-sm font-medium text-white
                                    transition-colors duration-200 hover:bg-admin-primary-hover"
                            >
                                <RefreshCw
                                    size={16}
                                    strokeWidth={1.8}
                                />
                                Try again
                            </button>
                        )}
                    </div>
                ) : (
                    <div
                        role="status"
                        className="mt-5 flex items-center justify-center gap-2.5 text-sm text-admin-muted"
                    >
                        <LoaderCircle
                            size={17}
                            strokeWidth={1.8}
                            className="animate-spin text-admin-primary"
                        />
                        Verifying your session...
                    </div>
                )}
            </div>
        </main>
    );
};
