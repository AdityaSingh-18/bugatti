import {
    Car,
    Building2,
    Images,
    Quote,
} from "lucide-react";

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
