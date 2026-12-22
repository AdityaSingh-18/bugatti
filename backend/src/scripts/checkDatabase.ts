import { sql } from "../db/index.js";

const checkDatabase = async () => {
    try {
        console.log("Connecting to Neon PostgreSQL...");

        const result = await sql`
            SELECT
                current_database() AS database_name,
                NOW() AS server_time,
                1 AS connected
        `;

        const database = result[0];

        if (!database || database.connected !== 1) {
            throw new Error("Database connection verification failed.");
        }

        console.log("Database connected successfully.");

        console.table({
            Database: database.database_name,
            ServerTime: database.server_time,
            Status: "Connected",
        });
    } catch {
        console.error(
            "Database connection failed. Check your DATABASE_URL and network connection."
        );

        process.exitCode = 1;
    }
};

checkDatabase();
