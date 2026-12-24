import {
    Car,
    BookOpen,
    Images,
    Quote,
} from "lucide-react";

import { adminNavigation } from "./adminNavigation";

type DashboardCounts = {
    carCount: number | string;
    brandStoryCount: number | string;
    postCount: number | string;
    quoteCount: number | string;
};

export const getDashboardStats = ({
    carCount,
    brandStoryCount,
    postCount,
    quoteCount,
}: DashboardCounts) => [
    {
        id: 1,
        title: "Hyper Sports Cars",
        value: carCount,
        icon: Car,
        path: "/admin/cars",
        iconBg: "bg-admin-primary-light",
        iconColor: "text-admin-primary",
    },
    {
        id: 2,
        title: "Brand Stories",
        value: brandStoryCount,
        icon: BookOpen,
        path: "/admin/brand-stories",
        iconBg: "bg-admin-peach",
        iconColor: "text-[#92633D]",
    },
    {
        id: 3,
        title: "Live Posts",
        value: postCount,
        icon: Images,
        path: "/admin/posts",
        iconBg: "bg-admin-lavender",
        iconColor: "text-[#70618F]",
    },
    {
        id: 4,
        title: "Quotes",
        value: quoteCount,
        icon: Quote,
        path: "/admin/quotes",
        iconBg: "bg-admin-rose",
        iconColor: "text-[#A15F58]",
    },
];

const contentDescriptions: Record<string, string> = {
    "/admin/banners": "Manage hero and feature sections",
    "/admin/brand-stories": "Manage brand stories, images and links",
    "/admin/cars": "Manage car models, images and videos",
    "/admin/quotes": "Manage animated typewriter quotes",
    "/admin/posts": "Manage social media posts",
};

export const dashboardContent = adminNavigation
    .filter((group) => group.title === "Content")
    .flatMap((group) => group.items)
    .map((item) => ({
        ...item,
        description: contentDescriptions[item.path],
    }));
