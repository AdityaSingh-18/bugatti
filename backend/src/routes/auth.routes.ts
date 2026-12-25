import type { FastifyPluginAsync } from "fastify";

import {
    signIn,
    getSession,
    signOut,
} from "../controllers/auth.controller.js";

export const authRoutes: FastifyPluginAsync = async (app) => {
    // Sign in with email and password
    app.post(
        "/sign-in/email",
        {
            schema: {
                body: {
                    type: "object",

                    required: [
                        "email",
                        "password",
                    ],

                    additionalProperties: false,

                    properties: {
                        email: {
                            type: "string",
                            minLength: 3,
                            maxLength: 254,
                        },

                        password: {
                            type: "string",
                            minLength: 1,
                            maxLength: 128,
                        },

                        rememberMe: {
                            type: "boolean",
                        },
                    },
                },
            },
        },
        signIn
    );

    // Get current authentication session
    app.get(
        "/get-session",
        {
            exposeHeadRoute: false,
        },
        getSession
    );

    // Sign out
    app.post(
        "/sign-out",
        {
            schema: {
                body: {
                    type: "object",
                    additionalProperties: false,
                    properties: {},
                },
            },
        },
        signOut
    );
};
