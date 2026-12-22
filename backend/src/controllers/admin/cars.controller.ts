import type {
    FastifyRequest,
    FastifyReply,
} from "fastify";

import {
    getCars,
    createCar,
    updateCar,
    CarServiceError,
} from "../../services/cars.service.js";

import {
    validateCar,
    isValidId,
} from "../../validators/car.validator.js";

type CarParams = {
    id: string;
};

// Handle database errors
const handleCarError = (
    error: unknown,
    request: FastifyRequest,
    reply: FastifyReply
) => {
    if (error instanceof CarServiceError) {
        return reply.code(error.statusCode).send({
            success: false,
            message: error.message,
        });
    }

    const databaseError = error as {
        code?: string;
        cause?: {
            code?: string;
        };
    } | null;

    const code =
        databaseError?.cause?.code ??
        databaseError?.code;

    if (code === "23505") {
        return reply.code(409).send({
            success: false,
            message: "A car with this model name already exists.",
        });
    }

    if (code === "23503") {
        return reply.code(400).send({
            success: false,
            message: "One or more selected media files are invalid.",
        });
    }

    request.log.error(
        {
            errorCode: code,
        },
        "Car operation failed"
    );

    return reply.code(500).send({
        success: false,
        message: "Unable to save car. Please try again.",
    });
};

// Get all admin cars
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

// Create car
export const createAdminCar = async (
    request: FastifyRequest,
    reply: FastifyReply
) => {
    const result = validateCar(request.body, "create");

    if (!result.success) {
        return reply.code(400).send({
            success: false,
            message: result.message,
        });
    }

    try {
        const car = await createCar(result.data);

        return reply.code(201).send({
            success: true,
            data: car,
        });
    } catch (error) {
        return handleCarError(error, request, reply);
    }
};

// Update car
export const updateAdminCar = async (
    request: FastifyRequest<{ Params: CarParams }>,
    reply: FastifyReply
) => {
    const { id } = request.params;

    const carId = Number(id);

    if (!/^[1-9]\d*$/.test(id) || !isValidId(carId)) {
        return reply.code(400).send({
            success: false,
            message: "Invalid car ID.",
        });
    }

    const result = validateCar(request.body, "update");

    if (!result.success) {
        return reply.code(400).send({
            success: false,
            message: result.message,
        });
    }

    try {
        const car = await updateCar(carId, result.data);

        return reply.code(200).send({
            success: true,
            data: car,
        });
    } catch (error) {
        return handleCarError(error, request, reply);
    }
};
