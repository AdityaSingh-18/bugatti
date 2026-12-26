import { buildApp } from "./buildApp.ts";

const app = buildApp();

const startServer = async () => {
    try {
        const port = Number(process.env.PORT ?? 3000);

        await app.listen({
            port,
            host: process.env.VERCEL === "1"
                ? "0.0.0.0"
                : "127.0.0.1",
        });

        app.log.info(
            "Bugatti CMS backend started successfully."
        );
    } catch (error) {
        app.log.error({
            errorName: error instanceof Error
                ? error.name
                : "UnknownError",
        }, "Unable to start the backend server.");

        process.exit(1);
    }
};

await startServer();
