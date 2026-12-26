import {
    useEffect,
    useId,
    useRef,
    useState,
} from "react";

import {
    Ellipsis,
    KeyRound,
    LogOut,
    Trash2,
    UserRoundCheck,
    UserRoundX,
    type LucideIcon,
} from "lucide-react";

import {
    AnimatePresence,
    motion,
    useReducedMotion,
} from "framer-motion";

import type {
    Administrator,
    AdministratorAction,
    SelectedAdministratorAction,
} from "../../../types/administrator";

type Props = {
    administrator: Administrator;
    onAction: (selection: SelectedAdministratorAction) => void;
};

type MenuItem = {
    action: AdministratorAction;
    label: string;
    icon: LucideIcon;
};

export const AdministratorActionsMenu = ({
    administrator,
    onAction,
}: Props) => {
    const [isOpen, setIsOpen] = useState(false);
    const [openAbove, setOpenAbove] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);

    const menuId = useId();
    const reduceMotion = useReducedMotion();

    const items: MenuItem[] = [
        {
            action: "reset-password",
            label: "Reset password",
            icon: KeyRound,
        },
        {
            action: "revoke-sessions",
            label: "Revoke sessions",
            icon: LogOut,
        },
        {
            action: administrator.isActive
                ? "suspend"
                : "reactivate",
            label: administrator.isActive
                ? "Suspend account"
                : "Reactivate account",
            icon: administrator.isActive
                ? UserRoundX
                : UserRoundCheck,
        },
    ];

    // Close menu on outside interaction or Escape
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
                buttonRef.current?.focus();
            }
        };

        document.addEventListener("pointerdown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("pointerdown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [isOpen]);

    // Determine menu position
    const handleToggle = () => {
        if (!isOpen && buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect();

            const spaceBelow = window.innerHeight - rect.bottom;
            const spaceAbove = rect.top;

            setOpenAbove(
                spaceBelow < 230 && spaceAbove > spaceBelow
            );
        }

        setIsOpen((previous) => !previous);
    };

    // Select account action
    const handleAction = (
        action: AdministratorAction
    ) => {
        setIsOpen(false);

        buttonRef.current?.focus();

        onAction({
            administrator,
            action,
        });
    };

    return (
        <div
            ref={containerRef}
            className="relative"
            onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                    setIsOpen(false);
                }
            }}
        >
            <button
                ref={buttonRef}
                type="button"
                onClick={handleToggle}
                aria-label={`Account actions for ${administrator.name}`}
                aria-expanded={isOpen}
                aria-controls={isOpen ? menuId : undefined}
                className={`flex size-9 cursor-pointer items-center justify-center
                    rounded-xl border transition-colors duration-200
                    ${isOpen
                        ? "border-admin-border bg-admin-primary-light text-admin-primary"
                        : "border-transparent text-admin-muted hover:border-admin-border hover:bg-admin-sidebar hover:text-admin-text"
                    }`}
            >
                <Ellipsis size={20} strokeWidth={1.8} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        id={menuId}
                        role="group"
                        aria-label="Administrator actions"
                        initial={reduceMotion
                            ? false
                            : {
                                opacity: 0,
                                scale: 0.97,
                                y: openAbove ? 5 : -5,
                            }}
                        animate={{
                            opacity: 1,
                            scale: 1,
                            y: 0,
                        }}
                        exit={{
                            opacity: 0,
                            scale: reduceMotion ? 1 : 0.97,
                        }}
                        transition={{
                            duration: reduceMotion ? 0 : 0.16,
                            ease: "easeOut",
                        }}
                        className={`absolute right-0 z-30 w-56 max-w-[calc(100vw-3rem)]
                            rounded-2xl border border-admin-border bg-admin-card
                            p-1.5 shadow-[0_12px_40px_rgba(46,42,35,0.12)]
                            ${openAbove
                                ? "bottom-full mb-2 origin-bottom-right"
                                : "top-full mt-2 origin-top-right"
                            }`}
                    >
                        {items.map((item) => {
                            const Icon = item.icon;

                            return (
                                <button
                                    key={item.action}
                                    type="button"
                                    onClick={() => handleAction(item.action)}
                                    className={`flex w-full cursor-pointer items-center gap-3
                                        rounded-xl px-3.5 py-3 text-left text-[13px]
                                        font-medium transition-colors duration-150
                                        ${item.action === "suspend"
                                            ? "text-[#92633D] hover:bg-admin-peach"
                                            : "text-admin-text hover:bg-admin-sidebar"
                                        }`}
                                >
                                    <Icon size={17} strokeWidth={1.7} />
                                    {item.label}
                                </button>
                            );
                        })}

                        <div className="mx-2 my-1 border-t border-admin-border" />

                        <button
                            type="button"
                            onClick={() => handleAction("delete")}
                            className="flex w-full cursor-pointer items-center gap-3
                                rounded-xl px-3.5 py-3 text-left text-[13px]
                                font-medium text-admin-danger transition-colors
                                duration-150 hover:bg-admin-rose"
                        >
                            <Trash2 size={17} strokeWidth={1.7} />
                            Delete account
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
