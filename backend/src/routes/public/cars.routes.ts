import type { FastifyPluginAsync } from "fastify";

import {
    getPublicCars,
} from "../../controllers/public/cars.controller.ts";

export const publicCarsRoutes: FastifyPluginAsync = async (app) => {
    app.get("/", getPublicCars);
};
