import {
    BrowserRouter,
    Routes,
    Route,
} from "react-router-dom";

import { Home } from "./pages/Home";
import { Dashboard } from "./pages/admin/Dashboard";

import { HomeLayout } from "./layouts/HomeLayout";
import { AdminLayout } from "./layouts/AdminLayout";

export const App = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<HomeLayout />}>
                    <Route path="/" element={<Home />} />
                </Route>

                <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<Dashboard />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
};
