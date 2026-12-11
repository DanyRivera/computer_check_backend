import { drizzle } from 'drizzle-orm/node-postgres';
import { sql } from 'drizzle-orm';
import { Pool } from 'pg';

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
})

const db = drizzle({client: pool})

export const connectDB = async () => {
    try {
        await db.execute(sql`SELECT 1`);
        console.log("✅ Conectado a PostgreSQL");
    } catch (error) {
        console.error("❌ Error al conectar con la base de datos");
        // console.log(error)
        process.exit(1);
    }
};

export default db;