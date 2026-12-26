import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

export const SuperAdminRoute = () => {
    const { canManageAdmins } = useAuth();

    if (!canManageAdmins) {
        return (
            <Navigate
                to="/admin"
                replace
            />
        );
    }

    return <Outlet />;
};
