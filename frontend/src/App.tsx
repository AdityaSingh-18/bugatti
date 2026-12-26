import {
    BrowserRouter,
    Routes,
    Route,
    Outlet,
    Navigate,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthProvider";

import { ProtectedRoute } from "./routes/ProtectedRoute";
import { SuperAdminRoute } from "./routes/SuperAdminRoute";
import { GuestRoute } from "./routes/GuestRoute";

import { HomeLayout } from "./layouts/HomeLayout";
import { AdminLayout } from "./layouts/AdminLayout";

import { Home } from "./pages/Home";
import { Login } from "./pages/admin/Login";
import { Dashboard } from "./pages/admin/Dashboard";
import { Banners } from "./pages/admin/Banners";
import { BrandStories } from "./pages/admin/BrandStories";
import { Quotes } from "./pages/admin/Quotes";
import { Cars } from "./pages/admin/Cars";
import { LivePosts } from "./pages/admin/LivePosts";
import { Administrators } from "./pages/admin/Administrators";
import { Settings } from "./pages/admin/Settings";

export const App = () => {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public website */}
                <Route element={<HomeLayout />}>
                    <Route path="/" element={<Home />} />
                </Route>

                {/* Authentication provider */}
                <Route
                    element={
                        <AuthProvider>
                            <Outlet />
                        </AuthProvider>
                    }
                >
                    {/* Guest routes */}
                    <Route element={<GuestRoute />}>
                        <Route path="/login" element={<Login />} />
                    </Route>

                    {/* Protected admin routes */}
                    <Route element={<ProtectedRoute />}>
                        <Route path="/admin" element={<AdminLayout />}>
                            <Route index element={<Dashboard />} />

                            <Route path="banners" element={<Banners />} />
                            <Route path="brand-stories" element={<BrandStories />} />
                            <Route path="quotes" element={<Quotes />} />
                            <Route path="cars" element={<Cars />} />
                            <Route path="posts" element={<LivePosts />} />
                            <Route path="settings" element={<Settings />} />

                            {/* Super Admin routes */}
                            <Route element={<SuperAdminRoute />}>
                                <Route
                                    path="administrators"
                                    element={<Administrators />}
                                />
                            </Route>

                            {/* Unknown admin routes */}
                            <Route
                                path="*"
                                element={<Navigate to="/admin" replace />}
                            />
                        </Route>
                    </Route>
                </Route>

                {/* Unknown public routes */}
                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />
            </Routes>
        </BrowserRouter>
    );
};
