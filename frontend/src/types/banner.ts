export type BannerType = "hero" | "feature";

export type Banner = {
    id: number;
    type: BannerType;
    video: string;
    logo: string;
    logoAlt: string;
    subtitle: string;
    buttonText: string;
    buttonUrl: string | null;
    displayOrder: number;
};

export type AdminBanner = Banner & {
    title: string;
    videoId: number;
    logoId: number;
    isPublished: boolean;
    createdAt: string;
    updatedAt: string;
};

export type AdminHero = AdminBanner & {
    type: "hero";
};

export type AdminFeature = AdminBanner & {
    type: "feature";
};
