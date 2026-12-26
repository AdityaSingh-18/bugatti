import {
    LayoutDashboard,
    PanelTop,
    BookOpen,
    Car,
    Quote,
    Images,
    FolderOpen,
    Settings,
    UsersRound,
    type LucideIcon,
} from "lucide-react";

type AdminNavigationItem = {
    name: string;
    path: string;
    icon: LucideIcon;
    superAdminOnly?: boolean;
    hideFromDemo?: boolean;
};

type AdminNavigationGroup = {
    title: string;
    items: AdminNavigationItem[];
};

export const adminNavigation: AdminNavigationGroup[] = [    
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
                name: "Brand Stories",
                path: "/admin/brand-stories",
                icon: BookOpen,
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
                name: "Live Posts",
                path: "/admin/posts",
                icon: Images,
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
                name: "Administrators",
                path: "/admin/administrators",
                icon: UsersRound,
                superAdminOnly: true,
            },
            {
                name: "Settings",
                path: "/admin/settings",
                icon: Settings,
                hideFromDemo: true,
            },
        ],
    },
];
