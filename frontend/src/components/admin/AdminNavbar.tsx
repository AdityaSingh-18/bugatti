import { Link, useLocation } from "react-router-dom";
import { Menu, ChevronRight } from "lucide-react";

import { adminNavigation } from "../../data/adminNavigation";

import { UserProfile } from "./auth/UserProfile";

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
        <header className="relative z-30 flex h-19 shrink-0 items-center justify-between gap-4 border-b 
            border-admin-border bg-admin-card px-4 sm:px-8"
        >
            {/* Navigation */}
            <div className="flex min-w-0 items-center gap-3">
                <button
                    type="button"
                    onClick={onMenuClick}
                    aria-label="Open sidebar"
                    aria-haspopup="dialog"
                    className="cursor-pointer rounded-lg p-2 text-admin-text transition-colors duration-200 
                        hover:bg-admin-primary-light lg:hidden"
                >
                    <Menu size={22} strokeWidth={1.7} />
                </button>

                {/* Breadcrumb */}
                <div className="flex items-center gap-2 text-sm min-w-0">
                    <Link
                        to="/admin"
                        className="hidden sm:block text-admin-muted hover:text-admin-primary transition-colors"
                    >
                        Workspace
                    </Link>

                    <ChevronRight
                        size={15}
                        strokeWidth={1.7}
                        className="hidden shrink-0 text-admin-muted sm:block"
                    />

                    <span className="font-medium text-admin-text truncate">
                        {activePage?.name || "Dashboard"}
                    </span>
                </div>
            </div>

            {/* Authenticated user profile */}
            <UserProfile key={pathname} />
        </header>
    );
};
