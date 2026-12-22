import { buildApp } from "./app.ts";

const app = buildApp();

const startServer = async () => {
    try {
        const port = Number(process.env.PORT ?? 3000);

        await app.listen({
            port,
            host: "127.0.0.1",
        });

        app.log.info(
            "Bugatti CMS backend started successfully."
        );
    } catch (error) {
        app.log.error(error);

        process.exit(1);
    }
};

await startServer();
