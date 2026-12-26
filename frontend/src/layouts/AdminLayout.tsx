import {
    Suspense,
    useEffect,
    useRef,
} from "react";

import {
    Outlet,
    useLocation,
} from "react-router-dom";

import { AdminSidebar } from "../components/admin/AdminSidebar";
import { AdminNavbar } from "../components/admin/AdminNavbar";
import { AdminToaster } from "../components/admin/AdminToaster";
import { DemoBanner } from "../components/admin/auth/DemoBanner";

// Admin page loading skeleton
const AdminPageLoading = () => {
    return (
        <div
            role="status"
            aria-label="Loading page"
            className="px-4 py-5 sm:px-6 md:px-8"
        >
            <span className="sr-only">
                Loading page...
            </span>

            <div
                aria-hidden="true"
                className="motion-safe:animate-pulse"
            >
                {/* Page heading */}
                <div className="mb-7 space-y-3">
                    <div className="h-8 w-44 rounded-lg bg-admin-border/60" />

                    <div className="h-4 w-full max-w-80 rounded-md bg-admin-border/40" />
                </div>

                {/* Content preview */}
                <div className="rounded-2xl border border-admin-border
                    bg-admin-card p-5 shadow-admin-card sm:p-6"
                >
                    <div className="mb-6 flex items-center justify-between gap-4">
                        <div className="h-5 w-32 rounded-md bg-admin-border/50" />

                        <div className="h-9 w-24 rounded-xl bg-admin-border/40" />
                    </div>

                    <div className="space-y-4">
                        {Array.from({ length: 4 }, (_, index) => (
                            <div
                                key={index}
                                className="flex items-center gap-4 py-2"
                            >
                                <div className="size-11 shrink-0 rounded-xl bg-admin-sidebar" />

                                <div className="flex-1 space-y-2">
                                    <div className="h-3.5 w-32 max-w-full rounded-md bg-admin-border/50" />

                                    <div className="h-3 w-52 max-w-full rounded-md bg-admin-border/30" />
                                </div>

                                <div className="hidden h-7 w-20 rounded-full
                                    bg-admin-sidebar sm:block"
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export const AdminLayout = () => {
    const sidebarRef = useRef<HTMLDialogElement>(null);

    const { pathname } = useLocation();

    const openSidebar = () => {
        sidebarRef.current?.showModal();
    };

    const closeSidebar = () => {
        sidebarRef.current?.close();
    };

    useEffect(() => {
        sidebarRef.current?.close();
    }, [pathname]);

    useEffect(() => {
        const mediaQuery = window.matchMedia("(min-width: 64rem)");

        const handleResize = () => {
            if (mediaQuery.matches) {
                sidebarRef.current?.close();
            }
        };

        mediaQuery.addEventListener("change", handleResize);

        return () => {
            mediaQuery.removeEventListener("change", handleResize);
        };
    }, []);

    return (
        <div className="flex h-dvh overflow-hidden bg-admin-bg text-admin-text font-sans">
            <AdminToaster />

            {/* Desktop Sidebar */}
            <div className="hidden lg:block shrink-0">
                <AdminSidebar />
            </div>

            {/* Mobile Sidebar */}
            <dialog
                ref={sidebarRef}
                aria-label="Admin navigation"
                onClick={(event) => {
                    if (event.target === event.currentTarget) {
                        closeSidebar();
                    }
                }}
                className="fixed inset-y-0 left-0 m-0 p-0 h-dvh max-h-none
                    w-68 max-w-[90vw] bg-admin-sidebar text-admin-text
                    backdrop:bg-black/25 backdrop:backdrop-blur-sm
                    motion-safe:transition-transform motion-safe:duration-300
                    motion-safe:ease-out open:translate-x-0
                    starting:open:-translate-x-full"
            >
                <AdminSidebar onClose={closeSidebar} />
            </dialog>

            {/* Main Content */}
            <div className="flex flex-col flex-1 min-w-0">
                <AdminNavbar onMenuClick={openSidebar} />

                <DemoBanner />

                <main className="flex-1 min-h-0 overflow-y-auto">
                    <Suspense fallback={<AdminPageLoading />}>
                        <Outlet />
                    </Suspense>
                </main>
            </div>
        </div>
    );
};
