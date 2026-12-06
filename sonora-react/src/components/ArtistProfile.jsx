import { useEffect, useState } from 'react';
import { Sidebar } from './Sidebar';
import { ARTISTAS_DESTACADOS, obtenerPerfilArtistaItunes } from '../services/itunes';

export function ArtistProfile({
  artistaSeleccionado,
  setCancionActual,
  irAArtista,
  volverInicio,
  usuario,
  agregarACola,
  favoritos = [],
  toggleFavorito,
  propsSidebar,
}) {
  const [perfil, setPerfil] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [bioPersonalizada, setBioPersonalizada] = useState('');
  const [editandoBio, setEditandoBio] = useState(false);

  const [misPlaylists, setMisPlaylists] = useState([]);
  const [cancionParaPlaylist, setCancionParaPlaylist] = useState(null);
  const [aviso, setAviso] = useState('');

  const nombreActual = artistaSeleccionado || ARTISTAS_DESTACADOS[0];
  const puedeEditarBio = Boolean(usuario && ['artista', 'admin'].includes(usuario.rol));

  useEffect(() => {
    const cargarPerfil = async () => {
      setCargando(true);
      setError('');
      setEditandoBio(false);

      try {
        const datos = await obtenerPerfilArtistaItunes(nombreActual);
        setPerfil(datos);

        const bioGuardada = localStorage.getItem(`sonora_bio_${datos.nombre}`);
        setBioPersonalizada(
          bioGuardada ||
            `${datos.nombre} es un artista destacado de ${datos.genero} disponible en el catálogo interactivo de Sonora vía iTunes Search API.`
        );
      } catch {
        setError('No se pudo cargar el perfil del artista desde iTunes.');
        setPerfil(null);
      } finally {
        setCargando(false);
      }
    };

    cargarPerfil();
  }, [nombreActual]);

  useEffect(() => {
    if (!usuario) {
      setMisPlaylists([]);
      return;
    }

    fetch('/api/playlists', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setMisPlaylists(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, [usuario]);

  const mostrarAviso = (texto) => {
    setAviso(texto);
    setTimeout(() => setAviso(''), 3000);
  };

  const esFavorito = (cancion) => {
    const id = String(cancion.trackId || cancion.id);
    return favoritos.some((f) => String(f.trackId) === id);
  };

  const manejarFavorito = async (cancion) => {
    const resultado = await toggleFavorito(cancion);
    if (resultado?.mensaje) mostrarAviso(resultado.mensaje);
  };

  const manejarAgregarCola = (cancion) => {
    agregarACola(cancion);
    mostrarAviso(`"${cancion.titulo}" agregada a la cola.`);
  };

  const guardarEnPlaylist = async (pl) => {
    if (!cancionParaPlaylist) return;

    const nuevaCancion = {
      trackId: String(cancionParaPlaylist.trackId || cancionParaPlaylist.id),
      titulo: cancionParaPlaylist.titulo,
      artista: cancionParaPlaylist.artista,
      imagen: cancionParaPlaylist.imagen || '',
      previewUrl: cancionParaPlaylist.archivo || cancionParaPlaylist.previewUrl || '',
    };

    const cancionesActualizadas = [...(pl.canciones || []), nuevaCancion];

    try {
      const res = await fetch(`/api/playlists/${pl._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ canciones: cancionesActualizadas }),
      });

      if (!res.ok) throw new Error();
      const actualizada = await res.json();
      setMisPlaylists((prev) => prev.map((p) => (p._id === pl._id ? actualizada : p)));
      setCancionParaPlaylist(null);
      mostrarAviso(`"${nuevaCancion.titulo}" agregada a "${pl.nombre}".`);
    } catch {
      mostrarAviso('No se pudo agregar la canción a la playlist.');
    }
  };

  const guardarBiografia = () => {
    if (!puedeEditarBio) return;
    if (perfil?.nombre) {
      localStorage.setItem(`sonora_bio_${perfil.nombre}`, bioPersonalizada);
    }
    setEditandoBio(false);
  };

  return (
    <main className="pagina-central">
      <section className="columna-principal">
        <div className="barra-superior-artista">
          <button
            type="button"
            className="btn-mini"
            style={{ flex: 'none', padding: '8px 14px', alignSelf: 'flex-start' }}
            onClick={volverInicio}
          >
            ← Volver al Inicio
          </button>

          <div>
            <h3 className="titulo-fila" style={{ marginBottom: '8px' }}>
              Artistas recomendados
            </h3>
            <div className="chips-generos" style={{ marginBottom: 0 }}>
              {ARTISTAS_DESTACADOS.map((nombre) => (
                <button
                  key={nombre}
                  type="button"
                  className={`chip-btn ${nombreActual.toLowerCase() === nombre.toLowerCase() ? 'activo' : ''}`}
                  onClick={() => irAArtista(nombre)}
                >
                  {nombre}
                </button>
              ))}
            </div>
          </div>
        </div>

        {cargando && <p>Cargando perfil de {nombreActual}...</p>}
        {error && <p style={{ color: '#b00020', fontWeight: 600 }}>{error}</p>}

        {!cargando && perfil && (
          <div className="perfil-artista">
            {/* CABECERA DEL ARTISTA */}
            <div className="cabecera-playlist">
              <img src={perfil.imagen} alt={perfil.nombre} className="portada-grande" />
              <div style={{ flex: 1 }}>
                <span className="badge-numero">ARTISTA · {perfil.genero}</span>
                <h2 style={{ margin: '6px 0' }}>{perfil.nombre}</h2>
                <p style={{ fontSize: '0.85rem', color: '#555', margin: '0 0 10px' }}>
                  Procedencia: {perfil.licencia}
                </p>

                {editandoBio && puedeEditarBio ? (
                  <div>
                    <textarea
                      rows="3"
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #87CEEB' }}
                      value={bioPersonalizada}
                      onChange={(e) => setBioPersonalizada(e.target.value)}
                    />
                    <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                      <button
                        type="button"
                        className="btn-play-card"
                        style={{ width: 'auto' }}
                        onClick={guardarBiografia}
                      >
                        Guardar biografía
                      </button>
                      <button
                        type="button"
                        className="btn-mini"
                        style={{ flex: 'none' }}
                        onClick={() => setEditandoBio(false)}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p style={{ margin: '0 0 8px' }}>{bioPersonalizada}</p>
                    {puedeEditarBio && (
                      <button
                        type="button"
                        className="btn-mini"
                        style={{ flex: 'none', padding: '5px 12px' }}
                        onClick={() => setEditandoBio(true)}
                      >
                        ✏️ Editar biografía
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* CANCIONES POPULARES */}
            <h3 className="titulo-fila">Canciones populares ({perfil.canciones.length})</h3>
            <div className="lista-pistas" style={{ marginBottom: '24px' }}>
              {perfil.canciones.slice(0, 10).map((cancion, idx) => (
                <div key={cancion.id} className="fila-pista">
                  <span className="pista-num">{idx + 1}</span>
                  <img src={cancion.imagen} alt={cancion.titulo} className="pista-thumb" />
                  <div className="pista-info">
                    <strong>{cancion.titulo}</strong>
                    <br />
                    <span className="pista-album">{cancion.album} · {cancion.anio}</span>
                  </div>
                  <div className="pista-acciones">
                    <button
                      type="button"
                      className="btn-play-card"
                      style={{ width: 'auto', marginBottom: 0, padding: '6px 14px' }}
                      onClick={() => setCancionActual(cancion, perfil.canciones.slice(0, 10))}
                    >
                      ▶
                    </button>
                    <button
                      type="button"
                      className="btn-mini"
                      onClick={() => {
                        if (!usuario) {
                          mostrarAviso('Inicia sesión para agregar canciones a una playlist.');
                          return;
                        }
                        setCancionParaPlaylist(cancion);
                      }}
                    >
                      + Playlist
                    </button>
                    <button
                      type="button"
                      className="btn-mini"
                      onClick={() => manejarAgregarCola(cancion)}
                    >
                      + Cola
                    </button>
                    <button
                      type="button"
                      className="btn-mini"
                      title={esFavorito(cancion) ? 'Quitar de favoritos' : 'Agregar a favoritos'}
                      onClick={() => manejarFavorito(cancion)}
                    >
                      {esFavorito(cancion) ? '♥' : '♡'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* ÁLBUMES */}
            <h3 className="titulo-fila">Álbumes destacados</h3>
            <div className="fila-playlists" style={{ marginBottom: '24px' }}>
              {perfil.albumes.slice(0, 6).map((alb) => (
                <article key={alb.nombre} className="tarjeta-playlist" style={{ cursor: 'default' }}>
                  <div className="portada-wrapper">
                    <img src={alb.imagen} alt={alb.nombre} />
                  </div>
                  <h3>{alb.nombre}</h3>
                  <p>Año: {alb.anio}</p>
                </article>
              ))}
            </div>

            {/* ARTISTAS RELACIONADOS */}
            {perfil.relacionados.length > 0 && (
              <div>
                <h3 className="titulo-fila">Artistas relacionados</h3>
                <div className="chips-generos">
                  {perfil.relacionados.map((rel) => (
                    <button
                      key={rel}
                      type="button"
                      className="tab-btn"
                      onClick={() => irAArtista(rel)}
                    >
                      {rel}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      <Sidebar {...propsSidebar} />

      {aviso && (
        <p
          role="status"
          style={{
            position: 'fixed',
            bottom: '90px',
            right: '20px',
            background: '#132437',
            color: '#fff',
            padding: '10px 16px',
            borderRadius: '8px',
            zIndex: 1000,
          }}
        >
          {aviso}
        </p>
      )}

      {cancionParaPlaylist && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
        >
          <div style={{ background: '#fff', padding: '20px', borderRadius: '10px', width: '90%', maxWidth: '360px' }}>
            <h3 style={{ marginTop: 0 }}>Agregar a playlist</h3>
            <p style={{ fontSize: '0.9rem' }}>
              <strong>{cancionParaPlaylist.titulo}</strong> — {cancionParaPlaylist.artista}
            </p>

            {misPlaylists.length === 0 ? (
              <p>No tienes playlists todavía. Crea una en la pestaña Biblioteca.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
                {misPlaylists.map((pl) => (
                  <button
                    key={pl._id}
                    type="button"
                    className="btn-play-card"
                    style={{ marginBottom: 0 }}
                    onClick={() => guardarEnPlaylist(pl)}
                  >
                    + {pl.nombre} ({pl.canciones?.length || 0})
                  </button>
                ))}
              </div>
            )}

            <button type="button" className="btn-mini" onClick={() => setCancionParaPlaylist(null)}>
              Cancelar
            </button>
          </div>
        </div>
      )}
    </main>
  );
}