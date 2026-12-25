import {
    Navigate,
    Outlet,
    useLocation,
} from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

import { AuthLoading } from "../components/admin/auth/AuthLoading";

type LoginLocationState = {
    from?: string;
};

// Validate the requested admin destination
const getRedirectPath = (
    state: LoginLocationState | null
) => {
    const from = state?.from;

    if (
        typeof from !== "string" ||
        !/^\/admin(?:\/|[?#]|$)/.test(from) ||
        from.includes("\\")
    ) {
        return "/admin";
    }

    try {
        const url = new URL(
            from,
            window.location.origin
        );

        if (
            url.origin !== window.location.origin ||
            (
                url.pathname !== "/admin" &&
                !url.pathname.startsWith("/admin/")
            )
        ) {
            return "/admin";
        }

        return url.pathname + url.search + url.hash;
    } catch {
        return "/admin";
    }
};

export const GuestRoute = () => {
    const location = useLocation();

    const {
        isLoading,
        isAuthenticated,
    } = useAuth();

    // Wait for session verification
    if (isLoading) {
        return <AuthLoading />;
    }

    // Redirect authenticated users
    if (isAuthenticated) {
        const destination = getRedirectPath(
            location.state as LoginLocationState | null
        );

        return (
            <Navigate
                to={destination}
                replace
            />
        );
    }

    // Render guest-only routes
    return <Outlet />;
};
