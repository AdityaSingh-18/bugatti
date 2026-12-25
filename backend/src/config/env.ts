import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";

if (existsSync(".env.local")) {
    loadEnvFile(".env.local");
}

// Read required environment variable
export const getRequiredEnv = (
    name: string
): string => {
    const value = process.env[name];

    if (!value?.trim()) {
        throw new Error(
            `${name} is missing. Check your environment variables.`
        );
    }

    return value;
};
