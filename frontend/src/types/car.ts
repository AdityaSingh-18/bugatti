export type Car = {
    id: number;
    name: string;
    img: string;
    imgAlt: string;
    logo: string;
    video: string | null;
    text: string;
    isPublished: boolean;
    displayOrder: number;
};

export type CreateCarPayload = {
    name: string;
    text: string;
    imgAlt: string;
    imageId: number;
    logoId: number;
    videoId?: number | null;
};

export type UpdateCarPayload = {
    name: string;
    text: string;
    imgAlt: string;
    imageId?: number;
    logoId?: number;
    videoId?: number | null;
};

export type CarMediaFiles = {
    img?: File;
    logo?: File;
    video?: File | null;
};
