import { Fragment, useEffect, useState } from 'react';
import { Sidebar } from './Sidebar';

export function Library({
  setCancionActual,
  usuario,
  favoritos = [],
  toggleFavorito,
  agregarACola,
  propsSidebar,
}) {
  const [playlists, setPlaylists] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const [nuevoNombre, setNuevoNombre] = useState('');

  const [editandoId, setEditandoId] = useState(null);
  const [editNombre, setEditNombre] = useState('');
  const [abiertaId, setAbiertaId] = useState(null);

  useEffect(() => {
    if (!usuario) {
      setPlaylists([]);
      return;
    }

    const cargarPlaylists = async () => {
      setCargando(true);
      setError('');
      try {
        const res = await fetch('/api/playlists', { credentials: 'include' });
        if (!res.ok) throw new Error('No se pudieron cargar tus playlists.');
        const data = await res.json();
        setPlaylists(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    };
    cargarPlaylists();
  }, [usuario]);

  const manejarCrear = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');

    if (nuevoNombre.trim().length < 3) {
      setError('El nombre debe tener al menos 3 caracteres.');
      return;
    }

    try {
      const res = await fetch('/api/playlists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ nombre: nuevoNombre.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Error al crear la playlist.');
        return;
      }

      setPlaylists((prev) => [data, ...prev]);
      setNuevoNombre('');
      setMensaje(`Playlist "${data.nombre}" creada con éxito.`);
    } catch {
      setError('No se pudo conectar con el servidor.');
    }
  };

  const iniciarEdicion = (pl) => {
    setEditandoId(pl._id);
    setEditNombre(pl.nombre);
    setMensaje('');
    setError('');
  };

  const manejarGuardarEdicion = async (id) => {
    if (editNombre.trim().length < 3) {
      setError('El nombre debe tener al menos 3 caracteres.');
      return;
    }

    try {
      const res = await fetch(`/api/playlists/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ nombre: editNombre.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Error al actualizar la playlist.');
        return;
      }

      setPlaylists((prev) => prev.map((pl) => (pl._id === id ? data : pl)));
      setEditandoId(null);
      setMensaje(`Playlist "${data.nombre}" actualizada.`);
    } catch {
      setError('No se pudo conectar con el servidor.');
    }
  };

  const manejarEliminar = async (pl) => {
    const confirmar = window.confirm(`¿Eliminar la playlist "${pl.nombre}"?`);
    if (!confirmar) return;

    setMensaje('');
    setError('');

    try {
      const res = await fetch(`/api/playlists/${pl._id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Error al eliminar la playlist.');
        return;
      }

      setPlaylists((prev) => prev.filter((item) => item._id !== pl._id));
      if (abiertaId === pl._id) setAbiertaId(null);
      setMensaje(`Playlist "${pl.nombre}" eliminada.`);
    } catch {
      setError('No se pudo conectar con el servidor.');
    }
  };

  const manejarQuitarCancion = async (pl, indice) => {
    setMensaje('');
    setError('');
    const nuevasCanciones = (pl.canciones || []).filter((_, i) => i !== indice);

    try {
      const res = await fetch(`/api/playlists/${pl._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ canciones: nuevasCanciones }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'No se pudo quitar la canción.');
        return;
      }

      setPlaylists((prev) => prev.map((p) => (p._id === pl._id ? data : p)));
      setMensaje(`Canción quitada de "${pl.nombre}".`);
    } catch {
      setError('No se pudo conectar con el servidor.');
    }
  };

  const reproducirListaNormalizada = (cancion, lista) => {
    const listaNormalizada = lista.map((c) => ({
      ...c,
      id: c.id || c.trackId,
      archivo: c.archivo || c.previewUrl,
    }));
    const actual =
      listaNormalizada.find((c) => c.id === (cancion.id || cancion.trackId)) ||
      listaNormalizada[0];
    setCancionActual(actual, listaNormalizada);
  };

  return (
    <main className="pagina-central">
      <section className="columna-principal">
        <h2>Biblioteca | Mis favoritos ({favoritos.length})</h2>

        {!usuario ? (
          <p id="mensaje-favoritos">Inicia sesión para ver y guardar tus canciones favoritas.</p>
        ) : favoritos.length === 0 ? (
          <p id="mensaje-favoritos">Aún no tienes canciones en favoritos. Agrégalas con el botón ♡.</p>
        ) : (
          <div className="lista-pistas" id="contenedor-favoritos">
            {favoritos.map((fav, idx) => (
              <div key={`${fav.trackId}-${idx}`} className="fila-pista">
                <span className="pista-num">{idx + 1}</span>
                <img
                  src={fav.imagen || '/placeholder.jpg'}
                  alt={fav.titulo}
                  className="pista-thumb"
                />
                <div className="pista-info">
                  <strong>{fav.titulo}</strong>
                  <br />
                  <span className="pista-album">
                    {fav.artista}
                    {fav.album ? ` · ${fav.album}` : ''}
                  </span>
                </div>
                <div className="pista-acciones">
                  <button
                    type="button"
                    className="btn-play-card"
                    style={{ width: 'auto', marginBottom: 0, padding: '6px 12px' }}
                    onClick={() => reproducirListaNormalizada(fav, favoritos)}
                  >
                    ▶
                  </button>
                  <button
                    type="button"
                    className="btn-mini"
                    onClick={() => agregarACola(fav)}
                  >
                    + Cola
                  </button>
                  <button
                    type="button"
                    className="btn-mini"
                    onClick={() => toggleFavorito(fav)}
                  >
                    Quitar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <hr style={{ margin: '25px 0' }} />

        <h2>Mis Playlists</h2>

        {!usuario ? (
          <p>Inicia sesión para crear y administrar tus playlists en Sonora.</p>
        ) : (
          <>
            <form
              id="form-playlist"
              onSubmit={manejarCrear}
              className="barra-busqueda"
              style={{ marginBottom: '15px' }}
              noValidate
            >
              <label htmlFor="nombre-playlist" style={{ fontWeight: 600 }}>
                Nueva playlist:
              </label>
              <input
                type="text"
                id="nombre-playlist"
                placeholder="Ej: Rock para estudiar"
                value={nuevoNombre}
                onChange={(e) => setNuevoNombre(e.target.value)}
                required
                minLength={3}
              />
              <button type="submit" className="btn-play-card" style={{ width: 'auto', marginBottom: 0 }}>
                + Crear Playlist
              </button>
            </form>

            {error && <p role="alert" style={{ color: '#b00020', fontWeight: 600 }}>{error}</p>}
            {mensaje && <p role="status" style={{ color: '#1E7B1E', fontWeight: 600 }}>{mensaje}</p>}

            {cargando ? (
              <p>Cargando tus playlists...</p>
            ) : playlists.length === 0 ? (
              <p>Todavía no has creado ninguna playlist.</p>
            ) : (
              <div className="lista-pistas" id="contenedor-playlists">
                {playlists.map((pl) => (
                  <Fragment key={pl._id}>
                    <div className="fila-pista">
                      {editandoId === pl._id ? (
                        <div style={{ flex: 1, display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                          <label htmlFor={`edit-pl-${pl._id}`} style={{ fontWeight: 600, fontSize: '0.85rem' }}>
                            Nuevo nombre:
                          </label>
                          <input
                            id={`edit-pl-${pl._id}`}
                            type="text"
                            value={editNombre}
                            onChange={(e) => setEditNombre(e.target.value)}
                            style={{ flex: 1, minWidth: '160px', padding: '6px 10px', borderRadius: '6px', border: '1px solid #87CEEB' }}
                          />
                          <button
                            type="button"
                            className="btn-play-card"
                            style={{ width: 'auto', marginBottom: 0, padding: '6px 12px' }}
                            onClick={() => manejarGuardarEdicion(pl._id)}
                          >
                            Guardar
                          </button>
                          <button
                            type="button"
                            className="btn-mini"
                            style={{ flex: 'none' }}
                            onClick={() => setEditandoId(null)}
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="pista-info">
                            <strong>{pl.nombre}</strong>
                            <br />
                            <span className="pista-album">
                              {pl.canciones?.length || 0} canciones
                            </span>
                          </div>
                          <div className="pista-acciones">
                            {pl.canciones?.length > 0 && (
                              <button
                                type="button"
                                className="btn-play-card"
                                style={{ width: 'auto', marginBottom: 0, padding: '6px 12px' }}
                                onClick={() => reproducirListaNormalizada(pl.canciones[0], pl.canciones)}
                              >
                                ▶
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn-mini"
                              onClick={() => setAbiertaId(abiertaId === pl._id ? null : pl._id)}
                            >
                              {abiertaId === pl._id ? 'Ocultar' : 'Ver'}
                            </button>
                            <button
                              type="button"
                              className="btn-mini"
                              onClick={() => iniciarEdicion(pl)}
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              className="btn-mini"
                              onClick={() => manejarEliminar(pl)}
                            >
                              Eliminar
                            </button>
                          </div>
                        </>
                      )}
                    </div>

                    {abiertaId === pl._id && (
                      <div style={{ padding: '8px 14px 12px', background: 'rgba(255,255,255,0.6)', borderRadius: '0 0 8px 8px', marginBottom: '8px' }}>
                        {!pl.canciones || pl.canciones.length === 0 ? (
                          <p style={{ margin: 0, fontSize: '0.85rem' }}>Esta playlist aún no tiene canciones.</p>
                        ) : (
                          pl.canciones.map((c, idx) => (
                            <div
                              key={`${c.id || idx}-${idx}`}
                              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid #ddd' }}
                            >
                              <span style={{ fontSize: '0.9rem' }}>
                                <strong>{c.titulo}</strong> — {c.artista}
                              </span>
                              <div style={{ display: 'flex', gap: '6px' }}>
                                <button
                                  type="button"
                                  className="btn-mini"
                                  onClick={() => reproducirListaNormalizada(c, pl.canciones)}
                                >
                                  ▶
                                </button>
                                <button
                                  type="button"
                                  className="btn-mini"
                                  onClick={() => manejarQuitarCancion(pl, idx)}
                                >
                                  Quitar
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </Fragment>
                ))}
              </div>
            )}
          </>
        )}
      </section>

      <Sidebar {...propsSidebar} />
    </main>
  );
}