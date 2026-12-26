import { lazy } from "react";

import {
    Navigate,
    Outlet,
    useLocation,
} from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

import { AuthLoading } from "../components/admin/auth/AuthLoading";

// Load password replacement screen only when required
const ChangePassword = lazy(() =>
    import("../pages/admin/ChangePassword").then((module) => ({
        default: module.ChangePassword,
    }))
);

export const ProtectedRoute = () => {
    const location = useLocation();

    const {
        isLoading,
        isAuthenticated,
        mustChangePassword,
        canChangePassword,
        error,
        refreshSession,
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

    // Require temporary password replacement
    if (mustChangePassword) {
        if (!canChangePassword) {
            return (
                <AuthLoading
                    error="Your account requires administrator assistance."
                    onRetry={() => {
                        void refreshSession();
                    }}
                />
            );
        }

        return <ChangePassword />;
    }

    // Render authenticated routes
    return <Outlet />;
};
