import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";

import { AdminSidebar } from "../components/admin/AdminSidebar";
import { AdminNavbar } from "../components/admin/AdminNavbar";
import { AdminToaster } from "../components/admin/AdminToaster";
import { DemoBanner } from "../components/admin/auth/DemoBanner";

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
                onClick={(e) => {
                    if (e.target === e.currentTarget) {
                        closeSidebar();
                    }
                }}
                className="fixed inset-y-0 left-0 m-0 p-0 h-dvh max-h-none w-68 max-w-[90vw] bg-admin-sidebar text-admin-text
                    backdrop:bg-black/25 backdrop:backdrop-blur-sm motion-safe:transition-transform
                    motion-safe:duration-300 motion-safe:ease-out open:translate-x-0 starting:open:-translate-x-full"
            >
                <AdminSidebar onClose={closeSidebar} />
            </dialog>

            {/* Main Content */}
            <div className="flex flex-col flex-1 min-w-0">
                <AdminNavbar onMenuClick={openSidebar} />

                <DemoBanner />

                <main className="flex-1 min-h-0 overflow-y-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};
