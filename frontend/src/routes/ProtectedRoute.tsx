import {
    Navigate,
    Outlet,
    useLocation,
} from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

import { AuthLoading } from "../components/admin/auth/AuthLoading";

export const ProtectedRoute = () => {
    const location = useLocation();

    const {
        isLoading,
        isAuthenticated,
        mustChangePassword,
        error,
        refreshSession,
        signOut,
        isSigningOut,
    } = useAuth();

    // Wait for session verification
    if (isLoading) {
        return <AuthLoading />;
    }

    // Handle session verification failure
    if (error) {
        return (
            <AuthLoading
                error={error}
                onRetry={() => {
                    void refreshSession();
                }}
            />
        );
    }

    // Redirect unauthenticated users
    if (!isAuthenticated) {
        return (
            <Navigate
                to="/login"
                replace
                state={{
                    from:
                        location.pathname +
                        location.search +
                        location.hash,
                }}
            />
        );
    }

    // Restrict temporary password accounts
    if (mustChangePassword) {
        return (
            <main className="flex min-h-dvh items-center justify-center bg-admin-bg px-6 text-admin-text">
                <div className="max-w-sm text-center">
                    <h1 className="text-xl font-semibold">
                        Password change required
                    </h1>

                    <p className="mt-3 text-sm leading-relaxed text-admin-muted">
                        You must change your temporary password before accessing the dashboard.
                    </p>

                    <button
                        type="button"
                        disabled={isSigningOut}
                        onClick={() => {
                            void signOut().catch(() => {
                                window.location.reload();
                            });
                        }}
                        className="mt-5 cursor-pointer rounded-xl bg-admin-primary px-5 py-2.5 text-sm font-medium 
                            text-white transition-colors hover:bg-admin-primary-hover disabled:opacity-60"
                    >
                        {isSigningOut ? "Signing out..." : "Sign out"}
                    </button>
                </div>
            </main>
        );
    }

    // Render authenticated routes
    return <Outlet />;
};
