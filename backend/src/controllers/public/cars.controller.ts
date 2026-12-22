import type {
    FastifyRequest,
    FastifyReply,
} from "fastify";

import { getCars } from "../../services/cars.service.js";

export const getPublicCars = async (
    _request: FastifyRequest,
    reply: FastifyReply
) => {
    const cars = await getCars("public");

    return reply.code(200).send({
        success: true,
        data: cars,
        count: cars.length,
    });
};
