import type {
    FastifyRequest,
    FastifyReply,
} from "fastify";

import { getCars } from "../../services/cars.service.js";

export const getAdminCars = async (
    _request: FastifyRequest,
    reply: FastifyReply
) => {
    const cars = await getCars("admin");

    return reply
        .header("Cache-Control", "private, no-store")
        .code(200)
        .send({
            success: true,
            data: cars,
            count: cars.length,
        });
};
