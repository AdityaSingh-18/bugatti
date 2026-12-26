import { Link, NavLink } from "react-router-dom";
import { ArrowUpRight, X } from "lucide-react";

import { adminNavigation } from "../../data/adminNavigation";

import { useAuth } from "../../hooks/useAuth";

type Props = {
    onClose?: () => void;
};

export const AdminSidebar = ({ onClose }: Props) => {
    const {
        canManageAdmins,
        isDemo,
    } = useAuth();

    // Filter navigation based on account permissions
    const visibleNavigation = adminNavigation
        .map((group) => ({
            ...group,
            items: group.items.filter((item) => {
                if (item.superAdminOnly && !canManageAdmins) {
                    return false;
                }

                if (item.hideFromDemo && isDemo) {
                    return false;
                }

                return true;
            }),
        }))
        .filter((group) => group.items.length > 0);

    return (
        <aside className="flex flex-col w-68 max-w-full h-full shrink-0 bg-admin-sidebar border-r border-admin-border">
            <div className="flex items-center justify-between px-7 py-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-[4px] text-admin-text">
                        BUGATTI
                    </h1>

                    <p className="mt-1 text-xs tracking-wide text-admin-muted">
                        Content Management System
                    </p>
                </div>

                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close sidebar"
                        className="p-2 rounded-lg cursor-pointer text-admin-muted hover:text-admin-primary hover:bg-admin-card
                            transition-colors duration-200"
                    >
                        <X size={20} strokeWidth={1.7} />
                    </button>
                )}
            </div>

            <nav
                aria-label="Admin navigation"
                className="flex-1 overflow-y-auto px-4 py-2 space-y-8"
            >
                {visibleNavigation.map((group) => (
                    <div key={group.title}>

                        <h2 className="px-4 mb-3 text-[11px] font-semibold uppercase tracking-[1.5px] text-admin-muted">
                            {group.title}
                        </h2>

                        <div className="space-y-1">
                            {group.items.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <NavLink
                                        key={item.path}
                                        to={item.path}
                                        onClick={onClose}
                                        end={item.path === "/admin"}
                                        className={({ isActive }) =>
                                            `group flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm
                                            font-medium transition-colors duration-200 ease-out
                                            ${isActive
                                                ? "bg-admin-primary text-white shadow-sm"
                                                : "text-admin-muted hover:bg-admin-card hover:text-admin-primary"
                                            }`
                                        }
                                    >
                                        <Icon
                                            size={19}
                                            strokeWidth={1.7}
                                            className="shrink-0 transition-transform duration-200 ease-out motion-safe:group-hover:scale-110"
                                        />

                                        <span>{item.name}</span>
                                    </NavLink>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            <div className="p-5 border-t border-admin-border">
                <Link
                    to="/"
                    onClick={onClose}
                    className="group flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-medium
                        bg-admin-card text-admin-primary border border-admin-border hover:bg-admin-primary-light
                        transition-colors duration-200"
                >
                    <span>View Website</span>

                    <ArrowUpRight
                        size={18}
                        strokeWidth={1.7}
                        className="transition-transform duration-200 motion-safe:group-hover:translate-x-0.5
                            motion-safe:group-hover:-translate-y-0.5"
                    />
                </Link>
            </div>
        </aside>
    );
};
