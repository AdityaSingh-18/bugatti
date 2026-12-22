import type { FastifyPluginAsync } from "fastify";

import {
    getAdminCars,
    createAdminCar,
    updateAdminCar,
} from "../../controllers/admin/cars.controller.js";

type CarParams = {
    id: string;
};

export const adminCarsRoutes: FastifyPluginAsync = async (app) => {
    app.get("/", getAdminCars);

    app.post("/", createAdminCar);

    app.patch<{ Params: CarParams }>(
        "/:id",
        updateAdminCar
    );
};
