import {
    useState,
    type FormEvent,
} from "react";

import { useNavigate } from "react-router-dom";

import {
    ArrowRight,
    Eye,
    EyeOff,
    LoaderCircle,
    LockKeyhole,
    Mail,
    MonitorPlay,
} from "lucide-react";

import { motion, useReducedMotion } from "framer-motion";

import { useAuth } from "../../../hooks/useAuth";

import { notify } from "../../../lib/toast";

type FormErrors = {
    email?: string;
    password?: string;
};

// Public read-only demo credentials
const demoCredentials = {
    email: "demo@bugatti.example",
    password: "demo@bugatti",
} as const;

export const LoginForm = () => {
    const navigate = useNavigate();

    const reduceMotion = useReducedMotion();

    const {
        signIn,
        isSigningIn,
        isLoading,
    } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const [errors, setErrors] = useState<FormErrors>({});
    const [loginError, setLoginError] = useState<string | null>(null);

    const isBusy = isSigningIn || isLoading;

    // Populate demo credentials
    const handleDemoCredentials = () => {
        setEmail(demoCredentials.email);
        setPassword(demoCredentials.password);

        setRememberMe(false);
        setShowPassword(false);

        setErrors({});
        setLoginError(null);
    };

    // Validate login fields
    const validateForm = () => {
        const nextErrors: FormErrors = {};

        if (!email.trim()) {
            nextErrors.email = "Email address is required.";
        } else if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ) {
            nextErrors.email = "Enter a valid email address.";
        }

        if (!password) {
            nextErrors.password = "Password is required.";
        }

        setErrors(nextErrors);

        return Object.keys(nextErrors).length === 0;
    };

    // Authenticate user
    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (isBusy)  return;

        setLoginError(null);

        if (!validateForm())  return;

        try {
            await signIn({
                email,
                password,
                rememberMe,
            });

            navigate("/admin", {
                replace: true,
            });

            notify.success("Signed in successfully.");
        } catch (error) {
            setLoginError(
                error instanceof Error
                    ? error.message
                    : "Unable to sign in. Please try again."
            );
        }
    };

    return (
        <motion.div
            initial={
                reduceMotion
                    ? false
                    : { opacity: 0, y: 12 }
            }
            animate={{
                opacity: 1,
                y: 0,
            }}
            transition={{
                duration: 0.45,
                ease: [0.22, 1, 0.36, 1],
            }}
            className="w-full max-w-100"
        >
            {/* Heading */}
            <div className="mb-5">
                <h1 className="text-[30px] font-semibold leading-tight tracking-tight text-admin-text sm:text-[32px]">
                    Welcome back
                </h1>

                <p className="mt-1.5 text-sm text-admin-muted">
                    Sign in to manage your website content.
                </p>
            </div>

            {/* Authentication form */}
            <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-3.5"
            >
                {/* Email */}
                <div>
                    <label
                        htmlFor="email"
                        className="mb-1.5 block text-[13px] font-medium text-admin-text"
                    >
                        Email address
                    </label>

                    <div className="relative">
                        <Mail
                            size={17}
                            strokeWidth={1.7}
                            aria-hidden="true"
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-admin-muted"
                        />

                        <input
                            id="email"
                            name="email"
                            type="email"
                            autoComplete="username"
                            placeholder="Enter your email"
                            value={email}
                            disabled={isBusy}
                            required
                            maxLength={254}
                            aria-invalid={Boolean(errors.email)}
                            aria-describedby={
                                errors.email
                                    ? "email-error"
                                    : undefined
                            }
                            onChange={(event) => {
                                setEmail(event.target.value);

                                setErrors((previous) => ({
                                    ...previous,
                                    email: undefined,
                                }));

                                setLoginError(null);
                            }}
                            className={`h-11 w-full rounded-xl border bg-admin-card pl-10 pr-4 text-sm 
                                text-admin-text outline-none placeholder:text-admin-muted/60 transition-all
                                duration-200 disabled:cursor-not-allowed disabled:opacity-60
                                ${errors.email
                                    ? "border-red-300 focus:ring-4 focus:ring-red-100"
                                    : "border-admin-border focus:border-admin-primary focus:ring-4 focus:ring-admin-primary/10"
                                }`}
                        />
                    </div>

                    {errors.email && (
                        <p
                            id="email-error"
                            role="alert"
                            className="mt-1 text-xs text-red-600"
                        >
                            {errors.email}
                        </p>
                    )}
                </div>

                {/* Password */}
                <div>
                    <label
                        htmlFor="password"
                        className="mb-1.5 block text-[13px] font-medium text-admin-text"
                    >
                        Password
                    </label>

                    <div className="relative">
                        <LockKeyhole
                            size={17}
                            strokeWidth={1.7}
                            aria-hidden="true"
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-admin-muted"
                        />

                        <input
                            id="password"
                            name="password"
                            type={showPassword ? "text" : "password"}
                            autoComplete="current-password"
                            placeholder="Enter your password"
                            value={password}
                            disabled={isBusy}
                            required
                            aria-invalid={Boolean(errors.password)}
                            aria-describedby={
                                errors.password
                                    ? "password-error"
                                    : undefined
                            }
                            onChange={(event) => {
                                setPassword(event.target.value);

                                setErrors((previous) => ({
                                    ...previous,
                                    password: undefined,
                                }));

                                setLoginError(null);
                            }}
                            className={`h-11 w-full rounded-xl border bg-admin-card pl-10 pr-11 text-sm 
                                text-admin-text outline-none placeholder:text-admin-muted/60 transition-all
                                duration-200 disabled:cursor-not-allowed disabled:opacity-60
                                ${errors.password
                                    ? "border-red-300 focus:ring-4 focus:ring-red-100"
                                    : "border-admin-border focus:border-admin-primary focus:ring-4 focus:ring-admin-primary/10"
                                }`}
                        />

                        <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                                setShowPassword((previous) => !previous);
                            }}
                            aria-label={
                                showPassword
                                    ? "Hide password"
                                    : "Show password"
                            }
                            className="absolute right-1.5 top-1/2 flex size-9 -translate-y-1/2 cursor-pointer 
                                items-center justify-center rounded-lg text-admin-muted transition-colors 
                                duration-200 hover:bg-admin-bg hover:text-admin-text"
                        >
                            {showPassword ? (
                                <EyeOff size={17} strokeWidth={1.7} />
                            ) : (
                                <Eye size={17} strokeWidth={1.7} />
                            )}
                        </button>
                    </div>

                    {errors.password && (
                        <p
                            id="password-error"
                            role="alert"
                            className="mt-1 text-xs text-red-600"
                        >
                            {errors.password}
                        </p>
                    )}
                </div>

                {/* Remember me */}
                <label className="flex w-fit cursor-pointer items-center gap-2 text-[13px] text-admin-muted">
                    <input
                        type="checkbox"
                        name="rememberMe"
                        checked={rememberMe}
                        disabled={isBusy}
                        onChange={(event) => {
                            setRememberMe(event.target.checked);
                        }}
                        className="size-4 cursor-pointer rounded accent-admin-primary"
                    />
                    Remember me
                </label>

                {/* Authentication error */}
                {loginError && (
                    <div
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-relaxed text-red-700"
                    >
                        {loginError}
                    </div>
                )}

                {/* Sign in */}
                <button
                    type="submit"
                    disabled={isBusy}
                    className="group flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 
                        rounded-xl bg-admin-primary text-sm font-medium text-white shadow-sm transition-all
                        duration-200 hover:bg-admin-primary-hover disabled:cursor-not-allowed disabled:opacity-65"
                >
                    {isBusy ? (
                        <>
                            <LoaderCircle
                                size={17}
                                strokeWidth={2}
                                className="animate-spin"
                            />

                            {isSigningIn
                                ? "Signing in..."
                                : "Checking session..."}
                        </>
                    ) : (
                        <>
                            Sign in
                            <ArrowRight
                                size={17}
                                strokeWidth={1.8}
                                className="transition-transform duration-200 motion-safe:group-hover:translate-x-1"
                            />
                        </>
                    )}
                </button>
            </form>

            {/* Divider */}
            <div className="my-4 flex items-center gap-3">
                <div className="h-px flex-1 bg-admin-border" />

                <span className="text-xs text-admin-muted">
                    or
                </span>

                <div className="h-px flex-1 bg-admin-border" />
            </div>

            {/* Demo access */}
            <div className="rounded-2xl border border-admin-border bg-admin-card p-3.5">
                <div className="flex items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-admin-primary-light
                        text-admin-primary"
                    >
                        <MonitorPlay
                            size={18}
                            strokeWidth={1.7}
                        />
                    </div>

                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-[13px] font-semibold text-admin-text">
                                Explore the dashboard
                            </h2>

                            <span className="rounded-full bg-admin-primary-light px-2 py-0.5 text-[10px] 
                                font-medium text-admin-primary"
                            >
                                Read only
                            </span>
                        </div>

                        <p className="mt-1 text-xs leading-relaxed text-admin-muted">
                            Explore the CMS without making changes.
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    disabled={isBusy}
                    onClick={handleDemoCredentials}
                    className="mt-3 flex h-10 w-full cursor-pointer items-center justify-center rounded-xl 
                        border border-admin-border bg-admin-bg text-[13px] font-medium text-admin-primary
                        transition-colors duration-200 hover:border-admin-primary/30 hover:bg-admin-primary-light 
                        disabled:cursor-not-allowed disabled:opacity-60"
                >
                    Use demo credentials
                </button>

                {email === demoCredentials.email && password === demoCredentials.password && (
                    <p
                        role="status"
                        className="mt-2 text-center text-xs text-admin-primary"
                    >
                        Credentials filled. Click Sign in to continue.
                    </p>
                )}
            </div>
        </motion.div>
    );
};
