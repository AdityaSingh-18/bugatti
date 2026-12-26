import {
    useEffect,
    useId,
    useRef,
    useState,
} from "react";

import { Link } from "react-router-dom";

import {
    ChevronDown,
    LogOut,
    Settings,
} from "lucide-react";

import {
    AnimatePresence,
    motion,
    useReducedMotion,
} from "framer-motion";

import { useAuth } from "../../../hooks/useAuth";

import type { UserRole } from "../../../types/auth";

import { LogoutDialog } from "./LogoutDialog";

type RoleConfig = {
    label: string;
    className: string;
};

const roleConfig: Record<UserRole, RoleConfig> = {
    super_admin: {
        label: "Super Admin",
        className: "bg-admin-lavender text-[#70618F]",
    },
    admin: {
        label: "Admin",
        className: "bg-admin-primary-light text-admin-primary",
    },
    demo: {
        label: "Demo Account",
        className: "bg-admin-peach text-[#92633D]",
    },
};

// Generate avatar initials
const getInitials = (name: string) => {
    const words = name.trim().split(/\s+/);

    const first = words[0]?.[0] ?? "";

    const last = words.length > 1
        ? words[words.length - 1]?.[0] ?? ""
        : "";

    return `${first}${last}`.toUpperCase() || "U";
};

export const UserProfile = () => {
    const {
        user,
        canChangePassword,
        mustChangePassword,
    } = useAuth();

    const reduceMotion = useReducedMotion();

    const dropdownId = useId();

    const containerRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);

    const [isOpen, setIsOpen] = useState(false);
    const [isLogoutOpen, setIsLogoutOpen] = useState(false);

    // Close dropdown when clicking outside or pressing Escape
    useEffect(() => {
        if (!isOpen)  return;

        const handleOutsideClick = (event: PointerEvent) => {
            if (
                event.target instanceof Node &&
                !containerRef.current?.contains(event.target)
            ) {
                setIsOpen(false);
            }
        };

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsOpen(false);

                triggerRef.current?.focus();
            }
        };

        document.addEventListener(
            "pointerdown",
            handleOutsideClick
        );

        document.addEventListener(
            "keydown",
            handleEscape
        );

        return () => {
            document.removeEventListener(
                "pointerdown",
                handleOutsideClick
            );

            document.removeEventListener(
                "keydown",
                handleEscape
            );
        };
    }, [isOpen]);

    // Open logout confirmation
    const handleLogout = () => {
        setIsOpen(false);

        triggerRef.current?.focus();

        setIsLogoutOpen(true);
    };

    // Close logout confirmation
    const closeLogout = () => {
        setIsLogoutOpen(false);

        triggerRef.current?.focus();
    };

    if (!user)  return null;

    const role = roleConfig[user.role];
    const initials = getInitials(user.name);

    return (
        <>
            <div
                ref={containerRef}
                className="relative shrink-0"
                onBlur={(event) => {
                    if (
                        !event.currentTarget.contains(
                            event.relatedTarget
                        )
                    ) {
                        setIsOpen(false);
                    }
                }}
            >
                {/* Profile trigger */}
                <button
                    ref={triggerRef}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={isOpen ? dropdownId : undefined}
                    aria-label={`Account options for ${user.name}`}
                    onClick={() => {
                        setIsOpen((previous) => !previous);
                    }}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl p-1.5 transition-colors 
                        duration-200 sm:pr-3 focus-visible:outline-2 focus-visible:outline-admin-primary
                        ${isOpen
                            ? "bg-admin-bg"
                            : "hover:bg-admin-bg"
                        }`}
                >
                    {/* Avatar */}
                    <div
                        aria-hidden="true"
                        className="flex size-10 shrink-0 items-center justify-center rounded-full 
                            bg-admin-primary-light text-sm font-semibold tracking-wide text-admin-primary"
                    >
                        {initials}
                    </div>

                    {/* Account information */}
                    <div className="hidden min-w-0 flex-col items-start sm:flex">
                        <span className="max-w-40 truncate text-sm font-semibold text-admin-text">
                            {user.name}
                        </span>

                        <span className="mt-0.5 text-xs text-admin-muted">
                            {role.label}
                        </span>
                    </div>

                    {/* Dropdown indicator */}
                    <ChevronDown
                        size={16}
                        strokeWidth={1.8}
                        className={`hidden text-admin-muted sm:block motion-safe:transition-transform duration-200
                            ${isOpen ? "rotate-180" : ""}`}
                    />
                </button>

                {/* Profile dropdown */}
                <AnimatePresence>
                    {isOpen && (
                        <motion.div
                            id={dropdownId}
                            initial={
                                reduceMotion
                                    ? false
                                    : {
                                        opacity: 0,
                                        y: -6,
                                        scale: 0.98,
                                    }
                            }
                            animate={{
                                opacity: 1,
                                y: 0,
                                scale: 1,
                            }}
                            exit={{
                                opacity: 0,
                                y: reduceMotion ? 0 : -4,
                                scale: reduceMotion ? 1 : 0.98,
                            }}
                            transition={{
                                duration: reduceMotion ? 0 : 0.18,
                                ease: [0.22, 1, 0.36, 1],
                            }}
                            className="absolute right-0 top-full z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] 
                                origin-top-right overflow-hidden rounded-2xl border border-admin-border
                                bg-admin-card shadow-lg shadow-black/5"
                        >
                            {/* Profile details */}
                            <div className="p-5">
                                <div className="flex items-center gap-3">
                                    <div
                                        aria-hidden="true"
                                        className="flex size-11 shrink-0 items-center justify-center rounded-full
                                            bg-admin-primary-light text-sm font-semibold tracking-wide text-admin-primary"
                                    >
                                        {initials}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <p
                                            title={user.name}
                                            className="truncate text-sm font-semibold text-admin-text"
                                        >
                                            {user.name}
                                        </p>

                                        <p
                                            title={user.email}
                                            className="mt-1 truncate text-xs text-admin-muted"
                                        >
                                            {user.email}
                                        </p>
                                    </div>
                                </div>

                                {/* Account role */}
                                <div className="mt-4 flex items-center justify-between">
                                    <span className="text-xs text-admin-muted">
                                        Account role
                                    </span>

                                    <span
                                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px]
                                            font-medium ${role.className}`}
                                    >
                                        {role.label}
                                    </span>
                                </div>
                            </div>

                            {/* Account actions */}
                            <div className="space-y-1 border-t border-admin-border p-2">
                                {canChangePassword && !mustChangePassword && (
                                    <Link
                                        to="/admin/settings"
                                        onClick={() => setIsOpen(false)}
                                        className="group flex w-full items-center gap-3 rounded-xl
                                            px-3.5 py-3 text-[13px] font-medium text-admin-text
                                            transition-colors duration-200 hover:bg-admin-sidebar"
                                    >
                                        <Settings
                                            size={17}
                                            strokeWidth={1.7}
                                            className="transition-transform duration-300
                                                motion-safe:group-hover:rotate-45"
                                        />
                                        Account settings
                                    </Link>
                                )}

                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    aria-haspopup="dialog"
                                    className="group flex w-full cursor-pointer items-center gap-3
                                        rounded-xl px-3.5 py-3 text-[13px] font-medium
                                        text-[#A15F58] transition-colors duration-200
                                        hover:bg-admin-rose"
                                >
                                    <LogOut
                                        size={17}
                                        strokeWidth={1.7}
                                        className="transition-transform duration-200
                                            motion-safe:group-hover:translate-x-0.5"
                                    />
                                    Sign out
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Logout confirmation */}
            {isLogoutOpen && ( <LogoutDialog onClose={closeLogout} />)}
        </>
    );
};
