import { put, del } from '@vercel/blob';
import { getDb } from '../../../../lib/db.js';

export const dynamic = 'force-dynamic';

// UPDATE: modificar uno
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const form = await request.formData();
    const persona = String(form.get('persona') || '').trim();
    const instrumento = String(form.get('instrumento') || '').trim();
    const nroParte = String(form.get('nroParte') || '').trim();
    const nroSerie = String(form.get('nroSerie') || '').trim();

    if (!persona || !instrumento || !nroParte || !nroSerie) {
      return Response.json({ error: 'Completa todos los campos' }, { status: 400 });
    }

    const sql = await getDb();
    const actual = await sql`SELECT foto_url FROM instrumentos WHERE id = ${id}`;
    if (actual.length === 0) {
      return Response.json({ error: 'No existe ese registro' }, { status: 404 });
    }

    let fotoUrl = actual[0].foto_url;
    const foto = form.get('foto');
    if (foto && foto.size > 0) {
      if (foto.size > 4 * 1024 * 1024) {
        return Response.json({ error: 'La foto no puede pesar mas de 4 MB' }, { status: 400 });
      }
      const nombre = foto.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const blob = await put(`instrumentos/${Date.now()}-${nombre}`, foto, { access: 'public' });
      if (fotoUrl) {
        try { await del(fotoUrl); } catch {}
      }
      fotoUrl = blob.url;
    }

    const filas = await sql`
      UPDATE instrumentos
      SET persona = ${persona}, instrumento = ${instrumento},
          nro_parte = ${nroParte}, nro_serie = ${nroSerie}, foto_url = ${fotoUrl}
      WHERE id = ${id}
      RETURNING *
    `;
    return Response.json(filas[0]);
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

// DELETE: borrar uno
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const sql = await getDb();
    const filas = await sql`DELETE FROM instrumentos WHERE id = ${id} RETURNING foto_url`;
    if (filas.length > 0 && filas[0].foto_url) {
      try { await del(filas[0].foto_url); } catch {}
    }
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
