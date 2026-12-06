import { useEffect, useState } from 'react';
import { Sidebar } from './Sidebar';
import { buscarEnItunes, FILAS_PLAYLISTS, obtenerAlbumesDestacados, obtenerCancionesDeAlbum } from '../services/itunes';

export function Home({
  setCancionActual,
  irAArtista,
  usuario,
  agregarACola,
  favoritos = [],
  toggleFavorito,
  propsSidebar,
}) {
  const [portadasPlaylists, setPortadasPlaylists] = useState({});

  const [albumesDestacados, setAlbumesDestacados] = useState([]);

  useEffect(() => {
    obtenerAlbumesDestacados()
      .then(setAlbumesDestacados)
      .catch(() => {});
  }, []);

  const [playlistActiva, setPlaylistActiva] = useState(null);
  const [cancionesVista, setCancionesVista] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [modoBusqueda, setModoBusqueda] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [errorApi, setErrorApi] = useState('');

  const [misPlaylists, setMisPlaylists] = useState([]);
  const [cancionParaPlaylist, setCancionParaPlaylist] = useState(null);
  const [avisoPlaylist, setAvisoPlaylist] = useState('');

  useEffect(() => {
    const cargarPortadas = async () => {
      const todas = FILAS_PLAYLISTS.flatMap((fila) => fila.playlists);
      const mapa = {};

      await Promise.all(
        todas.map(async (pl) => {
          try {
            const pistas = await buscarEnItunes(pl.query, 1);
            mapa[pl.id] = pistas[0]?.imagen || '/placeholder.jpg';
          } catch {
            mapa[pl.id] = '/placeholder.jpg';
          }
        })
      );

      setPortadasPlaylists(mapa);
    };

    cargarPortadas();
  }, []);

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
    setAvisoPlaylist(texto);
    setTimeout(() => setAvisoPlaylist(''), 3000);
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

  const abrirPlaylist = async (playlist) => {
    setCargando(true);
    setErrorApi('');
    setModoBusqueda(false);
    setPlaylistActiva(playlist);

    try {
      const pistas = await buscarEnItunes(playlist.query, 20);
      setCancionesVista(pistas);
    } catch {
      setErrorApi('No se pudo cargar esta playlist desde iTunes.');
      setCancionesVista([]);
    } finally {
      setCargando(false);
    }
  };

  const abrirAlbum = async (album) => {
  setCargando(true);
  setErrorApi('');
  setModoBusqueda(false);
  setPlaylistActiva({
    id: album.id,
    nombre: album.nombre,
    genero: album.genero,
    descripcion: `${album.artista} · ${album.anio}`,
    imagenDirecta: album.imagen,
    esAlbum: true,
  });

  try {
    const pistas = await obtenerCancionesDeAlbum(album.id);
    setCancionesVista(pistas);
  } catch {
    setErrorApi('No se pudo cargar este álbum desde iTunes.');
    setCancionesVista([]);
  } finally {
    setCargando(false);
  }
};

  const manejarBuscar = async (e) => {
    e.preventDefault();
    if (!busqueda.trim()) return;

    setCargando(true);
    setErrorApi('');
    setPlaylistActiva(null);
    setModoBusqueda(true);

    try {
      const pistas = await buscarEnItunes(busqueda, 24);
      setCancionesVista(pistas);
    } catch {
      setErrorApi('No se pudo completar la búsqueda en iTunes.');
      setCancionesVista([]);
    } finally {
      setCargando(false);
    }
  };

  const volverAlInicio = () => {
    setPlaylistActiva(null);
    setModoBusqueda(false);
    setBusqueda('');
    setCancionesVista([]);
  };

  return (
    <main className="pagina-central">
      <section className="columna-principal">
        <form className="barra-busqueda" onSubmit={manejarBuscar}>
          <input
            type="text"
            id="input-busqueda"
            aria-label="Buscar canciones, álbumes o artistas"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Busca cualquier canción, álbum o artista en iTunes..."
          />
          <button type="submit" className="btn-play-card" style={{ width: 'auto', marginBottom: 0 }}>
            Buscar
          </button>
          {(playlistActiva || modoBusqueda) && (
            <button
              type="button"
              className="btn-mini"
              style={{ flex: 'none', padding: '8px 14px' }}
              onClick={volverAlInicio}
            >
              ← Volver a Playlists
            </button>
          )}
        </form>

        {errorApi && <p style={{ color: '#b00020', fontWeight: 600 }}>{errorApi}</p>}

        {!playlistActiva && !modoBusqueda && (
          <div className="contenedor-filas">
            {FILAS_PLAYLISTS.map((fila) => (
              <div key={fila.tituloFila} className="seccion-fila">
                <h2 className="titulo-fila">{fila.tituloFila}</h2>
                <div className="fila-playlists">
                  {fila.playlists.map((pl) => (
                    <article
                      key={pl.id}
                      className="tarjeta-playlist"
                      onClick={() => abrirPlaylist(pl)}
                    >
                      <div className="portada-wrapper">
                        <img
                          src={portadasPlaylists[pl.id] || '/placeholder.jpg'}
                          alt={pl.nombre}
                        />
                        <span className="play-flotante">▶</span>
                      </div>
                      <span className="badge-numero">{pl.genero}</span>
                      <h3>{pl.nombre}</h3>
                      <p>{pl.descripcion}</p>
                    </article>
                  ))}
                </div>
              </div>
            ))}

            {albumesDestacados.length > 0 && (
              <div className="seccion-fila">
                <h2 className="titulo-fila">Top Álbumes en Chile</h2>
                <div className="fila-playlists">
                  {albumesDestacados.map((alb) => (
                    <article
                      key={alb.id}
                      className="tarjeta-playlist"
                      onClick={() => abrirAlbum(alb)}
                    >
                      <div className="portada-wrapper">
                        <img src={alb.imagen} alt={alb.nombre} />
                        <span className="play-flotante">▶</span>
                      </div>
                      <span className="badge-numero">{alb.anio || alb.genero}</span>
                      <h3>{alb.nombre}</h3>
                      <p>{alb.artista}</p>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {(playlistActiva || modoBusqueda) && (
          <div className="vista-detalle-playlist">
            <div className="cabecera-playlist">
              {playlistActiva ? (
                <>
                  <img
                    src={playlistActiva.imagenDirecta || portadasPlaylists[playlistActiva.id] || '/placeholder.jpg'}
                    alt={playlistActiva.nombre}
                    className="portada-grande"
                  />
                  <div>
                    <span className="badge-numero">PLAYLIST · {playlistActiva.genero}</span>
                    <h2>{playlistActiva.nombre}</h2>
                    <p>{playlistActiva.descripcion} · {cancionesVista.length} canciones</p>
                    {cancionesVista.length > 0 && (
                      <button
                        type="button"
                        className="btn-play-card"
                        style={{ width: 'auto', padding: '8px 20px', marginTop: '8px' }}
                        onClick={() => setCancionActual(cancionesVista[0], cancionesVista)}
                      >
                        ▶ Reproducir playlist
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <div>
                  <h2>Resultados para "{busqueda}"</h2>
                  <p>{cancionesVista.length} canciones encontradas en iTunes</p>
                </div>
              )}
            </div>

            {cargando ? (
              <p>Cargando canciones desde iTunes...</p>
            ) : (
              <div className="lista-pistas">
                {cancionesVista.map((cancion, idx) => (
                  <div key={cancion.id} className="fila-pista">
                    <span className="pista-num">{idx + 1}</span>
                    <img src={cancion.imagen} alt={cancion.titulo} className="pista-thumb" />
                    <div className="pista-info">
                      <strong>{cancion.titulo}</strong>
                      <br />
                      <button
                        type="button"
                        className="btn-enlace"
                        onClick={() => irAArtista(cancion.artista)}
                      >
                        {cancion.artista}
                      </button>
                      <span className="pista-album"> · {cancion.album}</span>
                    </div>
                    <div className="pista-acciones">
                      <button
                        type="button"
                        className="btn-play-card"
                        style={{ width: 'auto', marginBottom: 0, padding: '6px 14px' }}
                        onClick={() => setCancionActual(cancion, cancionesVista)}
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
            )}
          </div>
        )}
      </section>

      <Sidebar {...propsSidebar} />

      {avisoPlaylist && (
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
          {avisoPlaylist}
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