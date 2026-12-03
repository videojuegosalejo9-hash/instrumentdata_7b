import { put } from '@vercel/blob';
import { getDb } from '../../../lib/db.js';

export const dynamic = 'force-dynamic';

// READ: listar todos
export async function GET() {
  try {
    const sql = await getDb();
    const filas = await sql`SELECT * FROM instrumentos ORDER BY id DESC`;
    return Response.json(filas);
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

// CREATE: crear uno nuevo
export async function POST(request) {
  try {
    const form = await request.formData();
    const persona = String(form.get('persona') || '').trim();
    const instrumento = String(form.get('instrumento') || '').trim();
    const nroParte = String(form.get('nroParte') || '').trim();
    const nroSerie = String(form.get('nroSerie') || '').trim();

    if (!persona || !instrumento || !nroParte || !nroSerie) {
      return Response.json({ error: 'Completa todos los campos' }, { status: 400 });
    }

    let fotoUrl = null;
    const foto = form.get('foto');
    if (foto && foto.size > 0) {
      if (foto.size > 4 * 1024 * 1024) {
        return Response.json({ error: 'La foto no puede pesar mas de 4 MB' }, { status: 400 });
      }
      const nombre = foto.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const blob = await put(`instrumentos/${Date.now()}-${nombre}`, foto, { access: 'public' });
      fotoUrl = blob.url;
    }

    const sql = await getDb();
    const filas = await sql`
      INSERT INTO instrumentos (persona, instrumento, nro_parte, nro_serie, foto_url)
      VALUES (${persona}, ${instrumento}, ${nroParte}, ${nroSerie}, ${fotoUrl})
      RETURNING *
    `;
    return Response.json(filas[0], { status: 201 });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
