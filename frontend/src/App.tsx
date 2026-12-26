import {
    BrowserRouter,
    Routes,
    Route,
    Outlet,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthProvider";

import { ProtectedRoute } from "./routes/ProtectedRoute";
import { SuperAdminRoute } from "./routes/SuperAdminRoute";
import { GuestRoute } from "./routes/GuestRoute";

import { Login } from "./pages/admin/Login";
import { HomeLayout } from "./layouts/HomeLayout";
import { AdminLayout } from "./layouts/AdminLayout";

import { Home } from "./pages/Home";
import { Dashboard } from "./pages/admin/Dashboard";
import { Banners } from "./pages/admin/Banners";
import { BrandStories } from "./pages/admin/BrandStories";
import { Quotes } from "./pages/admin/Quotes";
import { Cars } from "./pages/admin/Cars";
import { LivePosts } from "./pages/admin/LivePosts";
import { Administrators } from "./pages/admin/Administrators";
import { Settings } from "./pages/admin/Settings";

import { adminNavigation } from "./data/adminNavigation";

const implementedRoutes = [
    "/admin",
    "/admin/banners",
    "/admin/brand-stories",
    "/admin/quotes",
    "/admin/cars",
    "/admin/posts",
    "/admin/administrators",
    "/admin/settings",
];

export const App = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<HomeLayout />}>
                    <Route path="/" element={<Home />} />
                </Route>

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

                            {adminNavigation
                                .flatMap((group) => group.items)
                                .filter((item) => !implementedRoutes.includes(item.path))
                                .map((item) => (
                                    <Route
                                        key={item.path}
                                        path={item.path}
                                        element={
                                            <div className="p-6 md:p-10">
                                                <h1 className="text-3xl font-semibold tracking-tight">
                                                    {item.name}
                                                </h1>

                                                <p className="mt-2 text-sm text-admin-muted">
                                                    This section is under development.
                                                </p>
                                            </div>
                                        }
                                    />
                                ))
                            }
                        </Route>
                    </Route>
                </Route>
            </Routes>
        </BrowserRouter>
    );
};
