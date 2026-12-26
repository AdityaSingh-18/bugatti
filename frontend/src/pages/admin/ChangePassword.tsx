import { useState } from "react";

import {
    KeyRound,
    LoaderCircle,
    LogOut,
} from "lucide-react";

import {
    motion,
    useReducedMotion,
} from "framer-motion";

import { LoginShowcase } from "../../components/admin/auth/LoginShowcase";
import { ChangePasswordForm } from "../../components/admin/auth/ChangePasswordForm";

import { useAuth } from "../../hooks/useAuth";

export const ChangePassword = () => {
    const {
        user,
        signOut,
        isSigningOut,
    } = useAuth();

    const reduceMotion = useReducedMotion();

    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [signOutError, setSignOutError] = useState<string | null>(null);

    // Sign out without completing password setup
    const handleSignOut = async () => {
        if (isSigningOut || isChangingPassword)  return;

        setSignOutError(null);

        try {
            await signOut();
        } catch {
            setSignOutError(
                "Unable to sign out. Please try again."
            );
        }
    };

    return (
        <main className="grid min-h-dvh bg-admin-bg text-admin-text lg:grid-cols-[1.05fr_1fr] xl:grid-cols-[1.15fr_1fr]">
            {/* Brand showcase */}
            <LoginShowcase />

            {/* Password setup panel */}
            <section className="flex min-h-dvh flex-col px-6 py-4 sm:px-10 sm:py-6 lg:px-12 xl:px-16
                [@media(max-height:760px)]:py-4"
            >
                {/* Header */}
                <header className="flex shrink-0 items-center justify-between">
                    <button
                        type="button"
                        onClick={handleSignOut}
                        disabled={isSigningOut || isChangingPassword}
                        className="group inline-flex cursor-pointer items-center
                            gap-2 text-[13px] font-medium text-admin-muted
                            transition-colors duration-200 hover:text-admin-primary
                            disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isSigningOut ? (
                            <LoaderCircle
                                size={16}
                                className="animate-spin"
                            />
                        ) : (
                            <LogOut
                                size={16}
                                strokeWidth={1.8}
                            />
                        )}
                        {isSigningOut ? "Signing out..." : "Sign out"}
                    </button>

                    <span className="text-lg font-bold tracking-[3px] text-admin-text lg:hidden">
                        BUGATTI
                    </span>
                </header>

                {/* Password setup form */}
                <div className="flex justify-center pt-6 sm:pt-8 [@media(max-height:760px)]:pt-4">
                    <motion.div
                        initial={reduceMotion
                            ? false
                            : {
                                opacity: 0,
                                y: 10,
                            }}
                        animate={{
                            opacity: 1,
                            y: 0,
                        }}
                        transition={{
                            duration: 0.4,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                        className="w-full max-w-[400px]"
                    >
                        {/* Heading */}
                        <div className="mb-6 [@media(max-height:760px)]:mb-4">
                            <div className="mb-4 flex size-12 items-center justify-center rounded-2xl 
                                bg-admin-primary-light text-admin-primary
                                [@media(max-height:760px)]:mb-3 [@media(max-height:760px)]:size-10"
                            >
                                <KeyRound
                                    size={23}
                                    strokeWidth={1.7}
                                />
                            </div>

                            <h1 className="text-[28px] font-semibold tracking-tight text-admin-text">
                                Set your password
                            </h1>

                            <p className="mt-2 text-sm leading-relaxed text-admin-muted">
                                Create a new password to secure your account
                                before accessing the dashboard.
                            </p>

                            {user && (
                                <p className="mt-2 break-all text-[13px] font-medium text-admin-primary">
                                    {user.email}
                                </p>
                            )}
                        </div>

                        {signOutError && (
                            <p
                                role="alert"
                                className="mb-4 rounded-xl bg-admin-rose px-4 py-3 text-[13px] text-admin-danger"
                            >
                                {signOutError}
                            </p>
                        )}

                        <ChangePasswordForm
                            mode="required"
                            disabled={isSigningOut}
                            onSubmittingChange={setIsChangingPassword}
                        />
                    </motion.div>
                </div>
            </section>
        </main>
    );
};
