import { useState } from "react";

import { Navigate } from "react-router-dom";

import {
    KeyRound,
    UserRound,
} from "lucide-react";

import {
    motion,
    useReducedMotion,
} from "framer-motion";

import { ProfileForm } from "../../components/admin/auth/ProfileForm";
import { ChangePasswordForm } from "../../components/admin/auth/ChangePasswordForm";

import { useAuth } from "../../hooks/useAuth";

export const Settings = () => {
    const {
        user,
        canChangePassword,
        mustChangePassword,
    } = useAuth();

    const reduceMotion = useReducedMotion();

    const [isSavingProfile, setIsSavingProfile] = useState(false);
    const [isChangingPassword, setIsChangingPassword] = useState(false);

    // Restrict account settings to administrators
    if (
        !user ||
        !canChangePassword ||
        mustChangePassword
    ) {
        return <Navigate to="/admin" replace />;
    }

    return (
        <div className="@container px-4 py-5 sm:px-6 md:px-8">
            {/* Page header */}
            <div className="mb-7">
                <h1 className="text-3xl font-semibold tracking-tight text-admin-text">
                    Settings
                </h1>

                <p className="mt-2 text-sm text-admin-muted">
                    Manage your personal information and account security.
                </p>
            </div>

            {/* Settings layout */}
            <div className="grid grid-cols-1 items-start gap-6 @[920px]:grid-cols-2">
                {/* Profile information */}
                <motion.section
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
                    aria-labelledby="profile-settings-title"
                    className="min-w-0 overflow-hidden rounded-2xl border border-admin-border bg-admin-card shadow-admin-card"
                >
                    {/* Card header */}
                    <div className="flex items-center gap-3.5 border-b border-admin-border px-5 py-5 sm:px-6">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl 
                            bg-admin-primary-light text-admin-primary"
                        >
                            <UserRound size={21} strokeWidth={1.7} />
                        </div>

                        <div>
                            <h2
                                id="profile-settings-title"
                                className="text-base font-semibold tracking-tight text-admin-text"
                            >
                                Profile information
                            </h2>

                            <p className="mt-1 text-xs text-admin-muted">
                                Manage your personal details.
                            </p>
                        </div>
                    </div>

                    {/* Profile form */}
                    <div className="p-5 sm:p-6">
                        <ProfileForm
                            key={user.id}
                            disabled={isChangingPassword}
                            onSubmittingChange={setIsSavingProfile}
                        />
                    </div>
                </motion.section>

                {/* Account security */}
                <motion.section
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
                        delay: reduceMotion ? 0 : 0.08,
                        ease: [0.22, 1, 0.36, 1],
                    }}
                    aria-labelledby="security-settings-title"
                    className="min-w-0 overflow-hidden rounded-2xl border border-admin-border bg-admin-card 
                        shadow-admin-card"
                >
                    {/* Card header */}
                    <div className="flex items-center gap-3.5 border-b border-admin-border px-5 py-5 sm:px-6">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl 
                            bg-admin-lavender text-[#70618F]"
                        >
                            <KeyRound size={21} strokeWidth={1.7} />
                        </div>

                        <div>
                            <h2
                                id="security-settings-title"
                                className="text-base font-semibold tracking-tight text-admin-text"
                            >
                                Account security
                            </h2>

                            <p className="mt-1 text-xs text-admin-muted">
                                Update your account password.
                            </p>
                        </div>
                    </div>

                    {/* Password form */}
                    <div className="p-5 sm:p-6">
                        <ChangePasswordForm
                            key={user.id}
                            mode="settings"
                            disabled={isSavingProfile}
                            onSubmittingChange={setIsChangingPassword}
                        />
                    </div>
                </motion.section>
            </div>
        </div>
    );
};
