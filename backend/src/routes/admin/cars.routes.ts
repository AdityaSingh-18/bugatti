import type { FastifyPluginAsync } from "fastify";

import {
    getAdminCars,
    createAdminCar,
    updateAdminCar,
    deleteAdminCar,
    updateAdminCarPublication,
    reorderAdminCars,
} from "../../controllers/admin/cars.controller.js";

type CarParams = {
    id: string;
};

export const adminCarsRoutes: FastifyPluginAsync = async (app) => {
    // Get cars
    app.get("/", getAdminCars);

    // Create car
    app.post("/", createAdminCar);

    // Reorder cars
    app.patch("/reorder", reorderAdminCars);

    // Update car
    app.patch<{ Params: CarParams }>(
        "/:id",
        updateAdminCar
    );

    // Publish or unpublish car
    app.patch<{ Params: CarParams }>(
        "/:id/publish",
        updateAdminCarPublication
    );

    // Delete car
    app.delete<{ Params: CarParams }>(
        "/:id",
        deleteAdminCar
    );
};
