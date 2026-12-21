import { Link, useLocation } from "react-router-dom";
import { Menu, ChevronRight } from "lucide-react";

import { adminNavigation } from "../../data/adminNavigation";

type Props = {
    onMenuClick: () => void;
};

export const AdminNavbar = ({ onMenuClick }: Props) => {
    const { pathname } = useLocation();

    const activePage = adminNavigation
        .flatMap((group) => group.items)
        .find((item) =>
            pathname === item.path ||
            (item.path !== "/admin" && pathname.startsWith(`${item.path}/`))
        );

    return (
        <header className="flex items-center justify-between
            h-19 shrink-0 px-4 sm:px-8
            bg-admin-card border-b border-admin-border">

            <div className="flex items-center gap-3 min-w-0">

                <button
                    type="button"
                    onClick={onMenuClick}
                    aria-label="Open sidebar"
                    aria-haspopup="dialog"
                    className="lg:hidden p-2 rounded-lg
                        text-admin-text hover:bg-admin-primary-light
                        transition-colors duration-200 cursor-pointer"
                >
                    <Menu size={22} strokeWidth={1.7} />
                </button>

                <div className="flex items-center gap-2 text-sm min-w-0">

                    <Link
                        to="/admin"
                        className="hidden sm:block text-admin-muted
                            hover:text-admin-primary transition-colors"
                    >
                        Workspace
                    </Link>

                    <ChevronRight
                        size={15}
                        strokeWidth={1.7}
                        className="hidden sm:block text-admin-muted"
                    />

                    <span className="font-medium text-admin-text truncate">
                        {activePage?.name || "Dashboard"}
                    </span>
                </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">

                <div className="flex items-center justify-center
                    size-10 rounded-full bg-admin-primary-light
                    text-admin-primary font-semibold text-sm">
                    A
                </div>

                <div className="hidden sm:flex flex-col">
                    <span className="text-sm font-semibold text-admin-text">
                        Administrator
                    </span>

                    <span className="text-xs text-admin-muted">
                        Admin Account
                    </span>
                </div>
            </div>
        </header>
    );
};
