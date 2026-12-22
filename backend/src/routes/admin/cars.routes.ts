import type { FastifyPluginAsync } from "fastify";

import {
    getAdminCars,
} from "../../controllers/admin/cars.controller.ts";

export const adminCarsRoutes: FastifyPluginAsync = async (app) => {
    app.get("/", getAdminCars);
};
