import { useState } from "react";

import {
    Eye,
    EyeOff,
    LockKeyhole,
} from "lucide-react";

type Props = {
    id: string;
    label: string;
    value: string;
    placeholder: string;
    autoComplete: "current-password" | "new-password";
    disabled?: boolean;
    error?: string;
    onChange: (value: string) => void;
};

export const PasswordField = ({
    id,
    label,
    value,
    placeholder,
    autoComplete,
    disabled = false,
    error,
    onChange,
}: Props) => {
    const [isVisible, setIsVisible] = useState(false);

    return (
        <div>
            <label
                htmlFor={id}
                className="mb-2 block text-[13px] font-medium text-admin-text"
            >
                {label}
            </label>

            <div className="relative">
                <LockKeyhole
                    size={17}
                    strokeWidth={1.7}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-admin-muted"
                />

                <input
                    id={id}
                    name={id}
                    type={isVisible ? "text" : "password"}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    autoCapitalize="none"
                    spellCheck={false}
                    disabled={disabled}
                    required
                    maxLength={128}
                    aria-invalid={!!error}
                    aria-describedby={error ? `${id}-error` : undefined}
                    className={`h-11 w-full rounded-xl border bg-admin-card
                        pl-10 pr-12 text-sm text-admin-text outline-none
                        transition-all duration-200 placeholder:text-admin-muted/60
                        disabled:cursor-not-allowed disabled:opacity-60
                        ${error
                            ? "border-admin-danger focus:ring-3 focus:ring-admin-danger/10"
                            : "border-admin-border focus:border-admin-primary focus:ring-3 focus:ring-admin-primary/10"
                        }`}
                />

                <button
                    type="button"
                    disabled={disabled}
                    onClick={() => setIsVisible(!isVisible)}
                    aria-label={isVisible
                        ? `Hide ${label.toLowerCase()}`
                        : `Show ${label.toLowerCase()}`}
                    className="absolute right-2.5 top-1/2 flex size-8
                        -translate-y-1/2 cursor-pointer items-center justify-center
                        rounded-lg text-admin-muted transition-colors duration-200
                        hover:bg-admin-sidebar hover:text-admin-text
                        disabled:cursor-not-allowed"
                >
                    {isVisible ? (
                        <EyeOff size={17} strokeWidth={1.7} />
                    ) : (
                        <Eye size={17} strokeWidth={1.7} />
                    )}
                </button>
            </div>

            {error && (
                <p
                    id={`${id}-error`}
                    role="alert"
                    className="mt-1.5 text-xs text-admin-danger"
                >
                    {error}
                </p>
            )}
        </div>
    );
};
