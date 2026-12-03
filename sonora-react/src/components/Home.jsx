import { useEffect, useState } from 'react';
import { Sidebar } from './Sidebar';
import { buscarEnItunes, FILAS_PLAYLISTS } from '../services/itunes';

export function Home({ setCancionActual, irAArtista }) {
  const [portadasPlaylists, setPortadasPlaylists] = useState({});
  const [playlistActiva, setPlaylistActiva] = useState(null);
  const [cancionesVista, setCancionesVista] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [modoBusqueda, setModoBusqueda] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [errorApi, setErrorApi] = useState('');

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
          </div>
        )}

        {(playlistActiva || modoBusqueda) && (
          <div className="vista-detalle-playlist">
            <div className="cabecera-playlist">
              {playlistActiva ? (
                <>
                  <img
                    src={portadasPlaylists[playlistActiva.id] || '/placeholder.jpg'}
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
                      <button type="button" className="btn-mini">+ Cola</button>
                      <button type="button" className="btn-mini">♡</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      <Sidebar />
    </main>
  );
}