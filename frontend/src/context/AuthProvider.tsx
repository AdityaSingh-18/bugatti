import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from "react";

import { AuthContext } from "./AuthContext";

import {
    ApiError,
    AUTH_RECHECK_EVENT,
} from "../lib/api";

import {
    getCurrentSession,
    signInUser,
    signOutUser,
} from "../services/auth.service";

import type {
    AuthContextValue,
    AuthSessionResponse,
    SignInInput,
} from "../types/auth";

type Props = {
    children: ReactNode;
};

export const AuthProvider = ({ children }: Props) => {
    const [authData, setAuthData] = useState<AuthSessionResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSigningIn, setIsSigningIn] = useState(false);
    const [isSigningOut, setIsSigningOut] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const requestRef = useRef<AbortController | null>(null);
    const mutationRef = useRef(false);

    const user = authData?.user ?? null;
    const session = authData?.session ?? null;

    // Retrieve and restore the current session
    const loadSession = useCallback(() => {
        requestRef.current?.abort();

        const controller = new AbortController();

        requestRef.current = controller;

        return getCurrentSession(controller.signal)
            .then((data) => {
                if (controller.signal.aborted)  return;

                setAuthData(data);
                setError(null);
            })
            .catch((error: unknown) => {
                if (controller.signal.aborted)  return;

                setAuthData(null);

                // Clear invalid or suspended sessions
                if (
                    error instanceof ApiError &&
                    (
                        error.status === 401 ||
                        error.status === 403
                    )
                ) {
                    setError(null);

                    return;
                }

                // Preserve network and server errors
                setError(
                    error instanceof Error
                        ? error.message
                        : "Unable to verify your session."
                );
            })
            .finally(() => {
                if (controller.signal.aborted)  return;

                setIsLoading(false);

                if (requestRef.current === controller) {
                    requestRef.current = null;
                }
            });
    }, []);

    // Restore authentication when the provider mounts
    useEffect(() => {
        void loadSession();

        return () => {
            requestRef.current?.abort();
        };
    }, [loadSession]);

    // Revalidate authentication after denied admin requests
    useEffect(() => {
        const handleAuthRecheck = () => {
            if (
                mutationRef.current ||
                requestRef.current
            ) {
                return;
            }

            void loadSession();
        };

        window.addEventListener(
            AUTH_RECHECK_EVENT,
            handleAuthRecheck
        );

        return () => {
            window.removeEventListener(
                AUTH_RECHECK_EVENT,
                handleAuthRecheck
            );
        };
    }, [loadSession]);

    // Manually refresh the current session
    const refreshSession = useCallback(async () => {
        if (mutationRef.current)  return;

        setIsLoading(true);
        setError(null);

        await loadSession();
    }, [loadSession]);

    // Synchronize the authenticated user's display name
    const updateProfileName = useCallback((
        userId: string,
        name: string
    ) => {
        setAuthData((previous) => {
            if (
                !previous ||
                previous.user.id !== userId ||
                previous.user.name === name
            ) {
                return previous;
            }

            return {
                ...previous,
                user: {
                    ...previous.user,
                    name,
                },
            };
        });
    }, []);

    // Sign in
    const signIn = useCallback(async (
        input: SignInInput
    ) => {
        if (mutationRef.current) {
            throw new Error(
                "An authentication request is already in progress."
            );
        }

        mutationRef.current = true;

        requestRef.current?.abort();

        setIsSigningIn(true);
        setError(null);

        try {
            await signInUser(input);

            const data = await getCurrentSession();

            if (!data) {
                throw new Error(
                    "Unable to establish your session. Please sign in again."
                );
            }

            setAuthData(data);
        } catch (error) {
            setAuthData(null);

            throw error instanceof Error
                ? error
                : new Error("Unable to sign in.");
        } finally {
            mutationRef.current = false;

            setIsSigningIn(false);
            setIsLoading(false);
        }
    }, []);

    // Sign out
    const signOut = useCallback(async () => {
        if (mutationRef.current) {
            throw new Error(
                "An authentication request is already in progress."
            );
        }

        mutationRef.current = true;
        requestRef.current?.abort();

        setIsSigningOut(true);

        try {
            await signOutUser();

            setAuthData(null);
            setError(null);
        } catch (error) {
            throw error instanceof Error
                ? error
                : new Error("Unable to sign out.");
        } finally {
            mutationRef.current = false;

            setIsSigningOut(false);
            setIsLoading(false);
        }
    }, []);

    // Clear expired sessions
    useEffect(() => {
        if (!session)  return;

        const expiresAt = Date.parse(session.expiresAt);

        const clearExpiredSession = () => {
            if (Date.now() >= expiresAt) {
                setAuthData((current) =>
                    current?.session.id === session.id
                        ? null
                        : current
                );
            }
        };

        const timeout = window.setTimeout(
            clearExpiredSession,
            Math.max(expiresAt - Date.now(), 0) + 100
        );

        // Handle returning to an inactive browser tab
        const handleVisibilityChange = () => {
            if (document.visibilityState === "visible") {
                clearExpiredSession();
            }
        };

        document.addEventListener(
            "visibilitychange",
            handleVisibilityChange
        );

        return () => {
            window.clearTimeout(timeout);

            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange
            );
        };
    }, [session]);

    // Authentication status
    const isAuthenticated = Boolean(
        user && session && user.isActive
    );

    // User roles
    const isSuperAdmin = user?.role === "super_admin";
    const isAdmin = user?.role === "admin";
    const isDemo = user?.role === "demo";

    const mustChangePassword = user?.mustChangePassword ?? false;

    // CMS permissions
    const canManageContent =
        isAuthenticated &&
        !mustChangePassword &&
        (isSuperAdmin || isAdmin);

    const canManageAdmins =
        isAuthenticated &&
        !mustChangePassword &&
        isSuperAdmin;

    const canChangePassword =
        isAuthenticated &&
        (isSuperAdmin || isAdmin);

    // Authentication context
    const value = useMemo<AuthContextValue>(() => ({
        user,
        session,

        isLoading,
        isSigningIn,
        isSigningOut,

        isAuthenticated,
        isSuperAdmin,
        isAdmin,
        isDemo,

        canManageContent,
        canManageAdmins,
        canChangePassword,

        mustChangePassword,

        error,

        signIn,
        signOut,
        refreshSession,
        updateProfileName,
    }), [
        user,
        session,

        isLoading,
        isSigningIn,
        isSigningOut,

        isAuthenticated,
        isSuperAdmin,
        isAdmin,
        isDemo,

        canManageContent,
        canManageAdmins,
        canChangePassword,

        mustChangePassword,

        error,

        signIn,
        signOut,
        refreshSession,
        updateProfileName,
    ]);

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
