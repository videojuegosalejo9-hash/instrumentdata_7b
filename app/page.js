'use client';

import { useEffect, useState } from 'react';

const vacio = { persona: '', instrumento: '', nroParte: '', nroSerie: '' };

export default function Home() {
  const [items, setItems] = useState([]);
  const [datos, setDatos] = useState(vacio);
  const [foto, setFoto] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState('');
  const [cargando, setCargando] = useState(false);

  async function cargar() {
    try {
      const r = await fetch('/api/instrumentos');
      const d = await r.json();
      if (!r.ok) {
        setMsg('Error: ' + d.error);
        return;
      }
      setItems(d);
    } catch (e) {
      setMsg('Error: ' + e.message);
    }
  }

  useEffect(() => {
    cargar();
  }, []);

  function limpiar() {
    setDatos(vacio);
    setFoto(null);
    setEditId(null);
    setFileKey((k) => k + 1);
  }

  async function guardar(e) {
    e.preventDefault();
    setCargando(true);
    setMsg('');

    const fd = new FormData();
    fd.append('persona', datos.persona);
    fd.append('instrumento', datos.instrumento);
    fd.append('nroParte', datos.nroParte);
    fd.append('nroSerie', datos.nroSerie);
    if (foto) fd.append('foto', foto);

    const url = editId ? `/api/instrumentos/${editId}` : '/api/instrumentos';
    const r = await fetch(url, { method: editId ? 'PUT' : 'POST', body: fd });
    const d = await r.json();
    setCargando(false);

    if (!r.ok) {
      setMsg('Error: ' + d.error);
      return;
    }
    setMsg(editId ? 'Registro modificado' : 'Registro creado');
    limpiar();
    cargar();
  }

  function editar(item) {
    setEditId(item.id);
    setDatos({
      persona: item.persona,
      instrumento: item.instrumento,
      nroParte: item.nro_parte,
      nroSerie: item.nro_serie,
    });
    setFoto(null);
    setFileKey((k) => k + 1);
    window.scrollTo(0, 0);
  }

  async function borrar(id) {
    if (!confirm('Borrar este registro?')) return;
    const r = await fetch(`/api/instrumentos/${id}`, { method: 'DELETE' });
    if (r.ok) {
      setMsg('Registro borrado');
      cargar();
    } else {
      setMsg('Error al borrar');
    }
  }

  return (
    <main>
      <h1>InstrumentData 7B</h1>

      {msg && <div className="msg">{msg}</div>}

      <h2>{editId ? `Editar registro ${editId}` : 'Agregar instrumento'}</h2>
      <form onSubmit={guardar}>
        <input
          type="text"
          placeholder="Nombre de la persona que carga el dato"
          value={datos.persona}
          maxLength={100}
          onChange={(e) => setDatos({ ...datos, persona: e.target.value })}
        />
        <input
          type="text"
          placeholder="Nombre del instrumento"
          value={datos.instrumento}
          maxLength={100}
          onChange={(e) => setDatos({ ...datos, instrumento: e.target.value })}
        />
        <input
          type="text"
          placeholder="Nro de parte"
          value={datos.nroParte}
          maxLength={50}
          onChange={(e) => setDatos({ ...datos, nroParte: e.target.value })}
        />
        <input
          type="text"
          placeholder="Nro de serie"
          value={datos.nroSerie}
          maxLength={50}
          onChange={(e) => setDatos({ ...datos, nroSerie: e.target.value })}
        />
        <label>
          Foto {editId && '(dejala vacia para conservar la actual)'}
          <br />
          <input
            key={fileKey}
            type="file"
            accept="image/*"
            onChange={(e) => setFoto(e.target.files[0] || null)}
          />
        </label>
        <div>
          <button type="submit" disabled={cargando}>
            {cargando ? 'Guardando...' : editId ? 'Guardar cambios' : 'Agregar'}
          </button>{' '}
          {editId && (
            <button type="button" onClick={limpiar}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Persona</th>
            <th>Instrumento</th>
            <th>Nro parte</th>
            <th>Nro serie</th>
            <th>Foto</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.id}>
              <td>{i.id}</td>
              <td>{i.persona}</td>
              <td>{i.instrumento}</td>
              <td>{i.nro_parte}</td>
              <td>{i.nro_serie}</td>
              <td>{i.foto_url ? <img src={i.foto_url} alt={i.instrumento} /> : '-'}</td>
              <td>
                <button onClick={() => editar(i)}>Editar</button>{' '}
                <button onClick={() => borrar(i.id)}>Borrar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
