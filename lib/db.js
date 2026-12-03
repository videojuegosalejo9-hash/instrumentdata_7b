import { neon } from '@neondatabase/serverless';

let tablaLista = false;

export async function getDb() {
  const sql = neon(process.env.DATABASE_URL);

  if (!tablaLista) {
    await sql`
      CREATE TABLE IF NOT EXISTS instrumentos (
        id SERIAL PRIMARY KEY,
        persona VARCHAR(100) NOT NULL,
        instrumento VARCHAR(100) NOT NULL,
        nro_parte VARCHAR(50) NOT NULL,
        nro_serie VARCHAR(50) NOT NULL,
        foto_url TEXT,
        creado TIMESTAMP DEFAULT NOW()
      )
    `;
    tablaLista = true;
  }

  return sql;
}
