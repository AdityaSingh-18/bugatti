import {
    Link,
    useSearchParams,
} from "react-router-dom";

import {
    ArrowLeft,
    CircleCheck,
    X,
} from "lucide-react";

import { LoginShowcase } from "../../components/admin/auth/LoginShowcase";
import { LoginForm } from "../../components/admin/auth/LoginForm";

export const Login = () => {
    const [searchParams, setSearchParams] = useSearchParams();

    const showSuccess = searchParams.get("passwordChanged") === "1";

    // Dismiss password change confirmation
    const dismissSuccess = () => {
        const updatedParams = new URLSearchParams(searchParams);

        updatedParams.delete("passwordChanged");

        setSearchParams(updatedParams, {
            replace: true,
        });
    };

    return (
        <main className="grid min-h-dvh bg-admin-bg text-admin-text lg:grid-cols-[1.05fr_1fr] xl:grid-cols-[1.15fr_1fr]">
            {/* Brand showcase */}
            <LoginShowcase />

            {/* Authentication panel */}
            <section className="flex min-h-dvh flex-col px-6 py-4 sm:px-10 sm:py-6 lg:px-12 xl:px-16
                [@media(max-height:760px)]:py-4"
            >
                {/* Header */}
                <header className="flex shrink-0 items-center justify-between">
                    <Link
                        to="/"
                        className="group inline-flex items-center gap-2 text-[13px] font-medium 
                            text-admin-muted transition-colors duration-200 hover:text-admin-primary"
                    >
                        <ArrowLeft
                            size={16}
                            strokeWidth={1.8}
                            className="transition-transform duration-200 motion-safe:group-hover:-translate-x-1"
                        />
                        Back to website
                    </Link>

                    <span className="text-lg font-bold tracking-[3px] text-admin-text lg:hidden">
                        BUGATTI
                    </span>
                </header>

                {/* Login form */}
                <div className="flex items-center justify-center pt-4">
                    <LoginForm />
                </div>

                {/* Password change confirmation */}
                {showSuccess && (
                    <div
                        role="status"
                        className="mx-auto mt-4 flex w-full max-w-[400px] items-start gap-3 rounded-xl 
                            border border-[#D6E6D9] bg-[#EAF3EC] px-4 py-3 text-[#476F52]"
                    >
                        <CircleCheck
                            size={18}
                            strokeWidth={1.8}
                            className="mt-0.5 shrink-0"
                        />

                        <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-semibold">
                                Password changed successfully
                            </p>

                            <p className="mt-0.5 text-xs leading-relaxed">
                                Sign in again using your new password.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={dismissSuccess}
                            aria-label="Dismiss confirmation"
                            className="shrink-0 cursor-pointer rounded-md p-1 transition-colors hover:bg-black/5"
                        >
                            <X size={15} />
                        </button>
                    </div>
                )}
            </section>
        </main>
    );
};
