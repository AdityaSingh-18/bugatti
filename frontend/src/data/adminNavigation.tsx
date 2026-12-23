import {
    LayoutDashboard,
    PanelTop,
    Building2,
    Car,
    Quote,
    Sparkles,
    Images,
    FolderOpen,
    PanelBottom,
    Settings,
} from "lucide-react";

export const adminNavigation = [
    {
        title: "Workspace",
        items: [
            {
                name: "Dashboard",
                path: "/admin",
                icon: LayoutDashboard,
            },
        ],
    },
    {
        title: "Content",
        items: [
            {
                name: "Banner Sections",
                path: "/admin/banners",
                icon: PanelTop,
            },
            {
                name: "La Maison",
                path: "/admin/la-maison",
                icon: Building2,
            },
            {
                name: "Hyper Sports Cars",
                path: "/admin/cars",
                icon: Car,
            },
            {
                name: "Quotes",
                path: "/admin/quotes",
                icon: Quote,
            },
            {
                name: "Sur Mesure",
                path: "/admin/sur-mesure",
                icon: Sparkles,
            },
            {
                name: "Live Posts",
                path: "/admin/posts",
                icon: Images,
            },
            {
                name: "Footer",
                path: "/admin/footer",
                icon: PanelBottom,
            },
        ],
    },
    {
        title: "Management",
        items: [
            {
                name: "Media Library",
                path: "/admin/media",
                icon: FolderOpen,
            },
            {
                name: "Settings",
                path: "/admin/settings",
                icon: Settings,
            },
        ],
    },
];
