import { Outlet } from "react-router-dom";
import { SmoothScroll } from "../lib/SmoothScroll";

export const HomeLayout = () => {
    return (
        <>
            <SmoothScroll />
            <Outlet />
        </>
    );
};
