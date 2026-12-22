import { asc, eq } from "drizzle-orm";

import { db } from "../db/index.js";
import { cars } from "../db/schema/index.js";

type CarScope = "public" | "admin";

export const getCars = async (scope: CarScope) => {
    const records = await db
        .select({
            id: cars.id,
            name: cars.name,
            imageId: cars.imageId,
            imgAlt: cars.imgAlt,
            logoId: cars.logoId,
            videoId: cars.videoId,
            text: cars.text,
            isPublished: cars.isPublished,
            displayOrder: cars.displayOrder,
        })
        .from(cars)
        .where(
            scope === "public"
                ? eq(cars.isPublished, true)
                : undefined
        )
        .orderBy(
            asc(cars.displayOrder),
            asc(cars.id)
        );

    const mediaPath = scope === "admin"
        ? "/api/admin/media"
        : "/api/media";

    return records.map((car) => ({
        id: car.id,
        name: car.name,
        img: `${mediaPath}/${car.imageId}`,
        imgAlt: car.imgAlt,
        logo: `${mediaPath}/${car.logoId}`,
        video: car.videoId !== null
            ? `${mediaPath}/${car.videoId}`
            : null,
        text: car.text,
        isPublished: car.isPublished,
        displayOrder: car.displayOrder,
    }));
};
