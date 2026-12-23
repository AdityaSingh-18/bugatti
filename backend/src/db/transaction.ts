import { Pool } from "@neondatabase/serverless";

import {
    drizzle,
} from "drizzle-orm/neon-serverless";

import * as schema from "./schema/index.js";

const createTransactionDb = (pool: Pool) => {
    return drizzle({
        client: pool,
        schema,
    });
};

type TransactionDb = ReturnType<typeof createTransactionDb>;

export type DatabaseTransaction = Parameters<
    Parameters<TransactionDb["transaction"]>[0]
>[0];

export const withTransaction = async <T>(
    operation: (tx: DatabaseTransaction) => Promise<T>
): Promise<T> => {
    const databaseUrl = process.env.DATABASE_URL;

    if (!databaseUrl) {
        throw new Error(
            "DATABASE_URL is missing. Check your environment variables."
        );
    }

    const pool = new Pool({
        connectionString: databaseUrl,
        max: 1,
    });

    try {
        const transactionDb = createTransactionDb(pool);

        return await transactionDb.transaction(operation);
    } finally {
        await pool.end();
    }
};
