import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const HOME_TITLE = "BUGATTI — Hyper Sports Cars & Automotive Excellence";

const pageTitles: Record<string, string> = {
    "/login": "Sign In",
    "/admin": "Dashboard",
    "/admin/banners": "Hero & Feature Sections",
    "/admin/brand-stories": "Brand Stories",
    "/admin/quotes": "Quotes",
    "/admin/cars": "Hyper Sports Cars",
    "/admin/posts": "Live Posts",
    "/admin/administrators": "Administrators",
    "/admin/settings": "Settings",
};

export const PageMetadata = () => {
    const { pathname } = useLocation();

    useEffect(() => {
        const path = pathname.replace(/\/+$/, "").toLowerCase() || "/";

        const isAdminPage =
            path === "/admin" ||
            path.startsWith("/admin/") ||
            path === "/login";

        // Update browser tab title
        const pageTitle = pageTitles[path];

        document.title = isAdminPage
            ? `${pageTitle ?? "Dashboard"} | BUGATTI CMS`
            : HOME_TITLE;

        // Prevent indexing of authentication and admin pages
        let robots = document.querySelector<HTMLMetaElement>(
            'meta[name="robots"]'
        );

        if (isAdminPage) {
            if (!robots) {
                robots = document.createElement("meta");
                robots.name = "robots";

                document.head.appendChild(robots);
            }

            robots.content = "noindex, nofollow";
        } else {
            robots?.remove();
        }
    }, [pathname]);

    return null;
};
