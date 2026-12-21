import { Outlet } from "react-router-dom";

import { AdminSidebar } from "../components/admin/AdminSidebar";

export const AdminLayout = () => {
    return (
        <div className="flex h-dvh overflow-hidden bg-admin-bg
            text-admin-text font-sans">

            <div className="hidden lg:block">
                <AdminSidebar />
            </div>

            <main className="flex-1 min-w-0 overflow-y-auto">
                <Outlet />
            </main>
        </div>
    );
};
