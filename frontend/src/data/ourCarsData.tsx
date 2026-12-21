import type { Car } from "../types/car";

import bugattiTourbillon from "../assets/images/bugattiTourbillon.avif";
import bugattiMistral from "../assets/images/bugattiMistral.avif";
import bugattiBolide from "../assets/images/bugattiBolide.avif";
import bugattiChiron from "../assets/images/bugattiChiron.avif";
import bugattiDivo from "../assets/images/bugattiDivo.avif";
import bugattiCentodieci from "../assets/images/bugattiCentodieci.avif";

import tourbillon from "../assets/images/tourbillon.avif";
import mistral from "../assets/images/mistral.avif";
import bolide from "../assets/images/bolide.avif";
import chiron from "../assets/images/chiron.avif";
import divo from "../assets/images/divo.avif";
import centodieci from "../assets/images/centodieci.avif";

import tourbillonVideo from "../assets/videos/tourbillonVideo.mp4";
import mistralVideo from "../assets/videos/mistralVideo.mp4";
import bolideVideo from "../assets/videos/bolideVideo.mp4";

export const ourCarsData: Car[] = [
    {
        id: 1,
        name: "Bugatti Tourbillon",
        img: bugattiTourbillon,
        imgAlt: "Bugatti Tourbillon",
        logo: tourbillon,
        video: tourbillonVideo,
        text: "Timeless elegance and Speed",
        isPublished: true,
        displayOrder: 1,
    },
    {
        id: 2,
        name: "Bugatti Mistral",
        img: bugattiMistral,
        imgAlt: "Bugatti Mistral",
        logo: mistral,
        video: mistralVideo,
        text: "Inspired by a Legendary Wind",
        isPublished: true,
        displayOrder: 2,
    },
    {
        id: 3,
        name: "Bugatti Bolide",
        img: bugattiBolide,
        imgAlt: "Bugatti Bolide",
        logo: bolide,
        video: bolideVideo,
        text: "La pur sang des automobiles",
        isPublished: true,
        displayOrder: 3,
    },
    {
        id: 4,
        name: "Bugatti Chiron",
        img: bugattiChiron,
        imgAlt: "Bugatti Chiron",
        logo: chiron,
        video: null,
        text: "Facets of Performance",
        isPublished: true,
        displayOrder: 4,
    },
    {
        id: 5,
        name: "Bugatti Divo",
        img: bugattiDivo,
        imgAlt: "Bugatti Divo",
        logo: divo,
        video: null,
        text: "Modern Coachbuilding at its best",
        isPublished: true,
        displayOrder: 5,
    },
    {
        id: 6,
        name: "Bugatti Centodieci",
        img: bugattiCentodieci,
        imgAlt: "Bugatti Centodieci",
        logo: centodieci,
        video: null,
        text: "Reminiscence of an icon",
        isPublished: true,
        displayOrder: 6,
    },
];
