import {
    Car,
    Building2,
    Images,
    Quote,
} from "lucide-react";

import { adminNavigation } from "./adminNavigation";

import { ourCarsData } from "./ourCarsData";
import { laMaisonData } from "./laMaisonData";
import { postData } from "./postData";
import { quotesData } from "./quotesData";

export const dashboardStats = [
    {
        id: 1,
        title: "Hyper Sports Cars",
        value: ourCarsData.length,
        icon: Car,
        path: "/admin/cars",
        iconBg: "bg-admin-primary-light",
        iconColor: "text-admin-primary",
    },
    {
        id: 2,
        title: "La Maison",
        value: laMaisonData.length,
        icon: Building2,
        path: "/admin/la-maison",
        iconBg: "bg-admin-peach",
        iconColor: "text-[#92633D]",
    },
    {
        id: 3,
        title: "Live Posts",
        value: postData.length,
        icon: Images,
        path: "/admin/posts",
        iconBg: "bg-admin-lavender",
        iconColor: "text-[#70618F]",
    },
    {
        id: 4,
        title: "Quotes",
        value: quotesData.length,
        icon: Quote,
        path: "/admin/quotes",
        iconBg: "bg-admin-rose",
        iconColor: "text-[#A15F58]",
    },
];

const contentDescriptions: Record<string, string> = {
    "/admin/hero": "Manage homepage banners and videos",
    "/admin/la-maison": "Manage brand stories and heritage cards",
    "/admin/cars": "Manage car models, images and videos",
    "/admin/quotes": "Manage animated typewriter quotes",
    "/admin/sur-mesure": "Manage customization section content",
    "/admin/posts": "Manage social media posts",
    "/admin/footer": "Manage footer links and navigation",
};

export const dashboardContent = adminNavigation
    .filter((group) => group.title === "Content")
    .flatMap((group) => group.items)
    .map((item) => ({
        ...item,
        description: contentDescriptions[item.path],
    }));
