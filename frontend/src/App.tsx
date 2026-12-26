import {
    lazy,
    Suspense,
} from "react";

import {
    BrowserRouter,
    Routes,
    Route,
    Outlet,
    Navigate,
} from "react-router-dom";

import { HomeLayout } from "./layouts/HomeLayout";
import { Home } from "./pages/Home";

import { PageMetadata } from "./routes/PageMetadata";

import { AuthLoading } from "./components/admin/auth/AuthLoading";

// Authentication provider
const AuthProvider = lazy(() =>
    import("./context/AuthProvider").then((module) => ({
        default: module.AuthProvider,
    }))
);

// Route guards
const ProtectedRoute = lazy(() =>
    import("./routes/ProtectedRoute").then((module) => ({
        default: module.ProtectedRoute,
    }))
);

const SuperAdminRoute = lazy(() =>
    import("./routes/SuperAdminRoute").then((module) => ({
        default: module.SuperAdminRoute,
    }))
);

const GuestRoute = lazy(() =>
    import("./routes/GuestRoute").then((module) => ({
        default: module.GuestRoute,
    }))
);

// Admin layout
const AdminLayout = lazy(() =>
    import("./layouts/AdminLayout").then((module) => ({
        default: module.AdminLayout,
    }))
);

// Authentication pages
const Login = lazy(() =>
    import("./pages/admin/Login").then((module) => ({
        default: module.Login,
    }))
);

// Admin pages
const Dashboard = lazy(() =>
    import("./pages/admin/Dashboard").then((module) => ({
        default: module.Dashboard,
    }))
);

const Banners = lazy(() =>
    import("./pages/admin/Banners").then((module) => ({
        default: module.Banners,
    }))
);

const BrandStories = lazy(() =>
    import("./pages/admin/BrandStories").then((module) => ({
        default: module.BrandStories,
    }))
);

const Quotes = lazy(() =>
    import("./pages/admin/Quotes").then((module) => ({
        default: module.Quotes,
    }))
);

const Cars = lazy(() =>
    import("./pages/admin/Cars").then((module) => ({
        default: module.Cars,
    }))
);

const LivePosts = lazy(() =>
    import("./pages/admin/LivePosts").then((module) => ({
        default: module.LivePosts,
    }))
);

const Administrators = lazy(() =>
    import("./pages/admin/Administrators").then((module) => ({
        default: module.Administrators,
    }))
);

const Settings = lazy(() =>
    import("./pages/admin/Settings").then((module) => ({
        default: module.Settings,
    }))
);

export const App = () => {
    return (
        <BrowserRouter>
            <PageMetadata />

            <Routes>
                {/* Public website */}
                <Route element={<HomeLayout />}>
                    <Route path="/" element={<Home />} />
                </Route>

                {/* Authentication provider */}
                <Route
                    element={
                        <Suspense fallback={<AuthLoading />}>
                            <AuthProvider>
                                <Outlet />
                            </AuthProvider>
                        </Suspense>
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
