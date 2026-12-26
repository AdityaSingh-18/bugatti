import {
    asc,
    eq,
    inArray,
    sql,
} from "drizzle-orm";

import {
    db,
    sql as neonSql,
} from "../db/index.js";

import { withTransaction } from "../db/transaction.js";

import {
    cars,
    media,
    type Car,
} from "../db/schema/index.js";

import type {
    CarInput,
} from "../validators/car.validator.js";

type CarScope = "public" | "admin";

export class CarServiceError extends Error {
    statusCode: number;

    constructor(message: string, statusCode: number) {
        super(message);
        this.name = "CarServiceError";
        this.statusCode = statusCode;
    }
}

// Format car response
const formatCar = (
    car: Car,
    scope: CarScope
) => {
    const mediaPath = scope === "admin"
        ? "/api/admin/media"
        : "/api/media";

    return {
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
    };
};

// Validate media references
const validateCarMedia = async (input: CarInput) => {
    const ids = [
        input.imageId,
        input.logoId,
        input.videoId,
    ].filter(
        (id): id is number => typeof id === "number"
    );

    if (ids.length === 0) return;

    const records = await db
        .select({
            id: media.id,
            mimeType: media.mimeType,
        })
        .from(media)
        .where(inArray(media.id, ids));

    const mediaTypes = new Map(
        records.map((file) => [file.id, file.mimeType])
    );

    if (
        input.imageId !== undefined &&
        !mediaTypes.get(input.imageId)?.startsWith("image/")
    ) {
        throw new CarServiceError(
            "The selected car image is invalid.",
            400
        );
    }

    if (
        input.logoId !== undefined &&
        !mediaTypes.get(input.logoId)?.startsWith("image/")
    ) {
        throw new CarServiceError(
            "The selected model logo is invalid.",
            400
        );
    }

    if (
        input.videoId !== undefined &&
        input.videoId !== null &&
        !mediaTypes.get(input.videoId)?.startsWith("video/")
    ) {
        throw new CarServiceError(
            "The selected video is invalid.",
            400
        );
    }
};

// Get cars
export const getCars = async (scope: CarScope) => {
    const records = await db
        .select()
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

    return records.map((car) => formatCar(car, scope));
};

// Create car
export const createCar = async (input: CarInput) => {
    const {
        imageId,
        logoId,
    } = input;

    if (
        imageId === undefined ||
        logoId === undefined
    ) {
        throw new CarServiceError(
            "Car image and logo are required.",
            400
        );
    }

    await validateCarMedia(input);

    return withTransaction(async (tx) => {
        // Lock the cars collection before assigning display order
        await tx.execute(
            sql`
                LOCK TABLE cars
                IN SHARE ROW EXCLUSIVE MODE
            `
        );

        const [createdCar] = await tx
            .insert(cars)
            .values({
                name: input.name,
                text: input.text,
                imgAlt: input.imgAlt,
                imageId,
                logoId,
                videoId: input.videoId ?? null,
                isPublished: false,

                displayOrder: sql<number>`(
                    SELECT COALESCE(MAX(display_order), 0) + 1
                    FROM cars
                )`,
            })
            .returning();

        if (!createdCar) {
            throw new CarServiceError(
                "Unable to create car.",
                500
            );
        }

        return formatCar(createdCar, "admin");
    });
};

// Update car
export const updateCar = async (
    id: number,
    input: CarInput
) => {
    await validateCarMedia(input);

    const [updatedCar] = await db
        .update(cars)
        .set({
            name: input.name,
            text: input.text,
            imgAlt: input.imgAlt,

            ...(input.imageId !== undefined && {
                imageId: input.imageId,
            }),

            ...(input.logoId !== undefined && {
                logoId: input.logoId,
            }),

            ...(input.videoId !== undefined && {
                videoId: input.videoId,
            }),

            updatedAt: new Date(),
        })
        .where(eq(cars.id, id))
        .returning();

    if (!updatedCar) {
        throw new CarServiceError(
            "Car not found.",
            404
        );
    }

    return formatCar(updatedCar, "admin");
};

// Publish or unpublish car
export const updateCarPublication = async (
    id: number,
    isPublished: boolean
) => {
    const [updatedCar] = await db
        .update(cars)
        .set({
            isPublished,
            updatedAt: new Date(),
        })
        .where(eq(cars.id, id))
        .returning();

    if (!updatedCar) {
        throw new CarServiceError(
            "Car not found.",
            404
        );
    }

    return formatCar(updatedCar, "admin");
};

// Delete car
export const deleteCar = async (id: number) => {
    const [, deleted] = await neonSql.transaction([
        neonSql`
            LOCK TABLE cars IN SHARE ROW EXCLUSIVE MODE
        `,

        neonSql`
            WITH deleted_car AS (
                DELETE FROM cars
                WHERE id = ${id}
                RETURNING id
            ),
            remaining_cars AS (
                SELECT
                    id,
                    ROW_NUMBER() OVER (
                        ORDER BY display_order, id
                    )::integer AS new_order
                FROM cars
                WHERE id <> ${id}
            ),
            reordered AS (
                UPDATE cars AS c
                SET
                    display_order = r.new_order,
                    updated_at = NOW()
                FROM remaining_cars AS r
                WHERE c.id = r.id
                    AND c.display_order <> r.new_order
                    AND EXISTS (
                        SELECT 1 FROM deleted_car
                    )
                RETURNING c.id
            )
            SELECT id FROM deleted_car
        `,
    ]);

    if (deleted.length === 0) {
        throw new CarServiceError(
            "Car not found.",
            404
        );
    }

    return {
        id,
    };
};

// Reorder cars
export const reorderCars = async (
    carIds: number[],
    previousIds: number[]
) => {
    const orderedIds = JSON.stringify(carIds);
    const originalIds = JSON.stringify(previousIds);

    const [, updated] = await neonSql.transaction([
        neonSql`
            LOCK TABLE cars IN SHARE ROW EXCLUSIVE MODE
        `,

        neonSql`
            WITH requested_order AS (
                SELECT
                    value::integer AS id,
                    position::integer AS new_order
                FROM jsonb_array_elements_text(
                    ${orderedIds}::jsonb
                ) WITH ORDINALITY AS items(value, position)
            ),
            current_collection AS (
                SELECT COALESCE(
                    jsonb_agg(id ORDER BY display_order, id),
                    '[]'::jsonb
                ) AS ids
                FROM cars
            )
            UPDATE cars AS c
            SET
                display_order = r.new_order,
                updated_at = NOW()
            FROM requested_order AS r
            WHERE c.id = r.id
                AND (
                    SELECT ids FROM current_collection
                ) = ${originalIds}::jsonb
            RETURNING
                c.id,
                c.display_order AS "displayOrder"
        `,
    ]);

    if (updated.length !== carIds.length) {
        throw new CarServiceError(
            "The collection has changed. Refresh the page and try again.",
            409
        );
    }

    return carIds.map((id, index) => ({
        id,
        displayOrder: index + 1,
    }));
};
