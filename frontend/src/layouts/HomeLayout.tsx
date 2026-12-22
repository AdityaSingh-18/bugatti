import { Outlet } from "react-router-dom";
import { SmoothScroll } from "../components/animations/SmoothScroll";

export const HomeLayout = () => {
    return (
        <>
            <SmoothScroll />
            <Outlet />
        </>
    );
};
