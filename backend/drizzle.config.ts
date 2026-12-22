import { defineConfig } from "drizzle-kit";
import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";

if (existsSync(".env.local")) {
    loadEnvFile(".env.local");
}

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
    throw new Error(
        "DATABASE_URL is missing. Check your environment variables."
    );
}

export default defineConfig({
    schema: [
        "./src/db/schema/media.ts",
        "./src/db/schema/cars.ts",
    ],

    out: "./drizzle",

    dialect: "postgresql",

    dbCredentials: {
        url: databaseUrl,
    },

    verbose: true,

    strict: true,
});
