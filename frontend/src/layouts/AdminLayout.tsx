import { Outlet } from "react-router-dom";

export const AdminLayout = () => {
    return (
        <div className="min-h-screen bg-admin-bg text-admin-text">
            <Outlet />
        </div>
    );
};