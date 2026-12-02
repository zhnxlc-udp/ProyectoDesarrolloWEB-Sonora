import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { catalogoCanciones, catalogoArtistas } from '../data';

export function Home({ setCancionActual, irAArtista }) {
  const [tabActiva, setTabActiva] = useState('canciones');
  const [busqueda, setBusqueda] = useState('');
  const [generoElegido, setGeneroElegido] = useState('Todos');

  const generos = ['Todos', ...new Set(catalogoCanciones.map((c) => c.genero))];

  const cancionesFiltradas = catalogoCanciones.filter((c) => {
    const coincideTexto =
      c.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
      c.artista.toLowerCase().includes(busqueda.toLowerCase()) ||
      c.genero.toLowerCase().includes(busqueda.toLowerCase());

    const coincideGenero =
      tabActiva !== 'generos' || generoElegido === 'Todos' || c.genero === generoElegido;

    return coincideTexto && coincideGenero;
  });

  const artistasFiltrados = catalogoArtistas.filter(
    (a) =>
      a.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      a.genero.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <main className="pagina-central">
      <section className="columna-principal">
        {/* BARRA DE BÚSQUEDA */}
        <div className="barra-busqueda">
          <label htmlFor="input-busqueda" className="sr-only">Buscador</label>
          <input
            type="text"
            id="input-busqueda"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Busca canciones, artistas o géneros..."
          />
          {busqueda && (
            <button type="button" className="btn-secundario" onClick={() => setBusqueda('')}>
              Limpiar
            </button>
          )}
        </div>

        {/* PESTAÑAS DE ORGANIZACIÓN */}
        <div className="tabs-inicio">
          <button
            type="button"
            className={`tab-btn ${tabActiva === 'canciones' ? 'activa' : ''}`}
            onClick={() => setTabActiva('canciones')}
          >
            Top Canciones
          </button>
          <button
            type="button"
            className={`tab-btn ${tabActiva === 'artistas' ? 'activa' : ''}`}
            onClick={() => setTabActiva('artistas')}
          >
            Artistas
          </button>
          <button
            type="button"
            className={`tab-btn ${tabActiva === 'generos' ? 'activa' : ''}`}
            onClick={() => setTabActiva('generos')}
          >
            Géneros
          </button>
        </div>

        {/* FILTRO DE GÉNEROS (solo visible en la pestaña Géneros) */}
        {tabActiva === 'generos' && (
          <div className="chips-generos">
            {generos.map((g) => (
              <button
                key={g}
                type="button"
                className={`chip-btn ${generoElegido === g ? 'activo' : ''}`}
                onClick={() => setGeneroElegido(g)}
              >
                {g}
              </button>
            ))}
          </div>
        )}

        {/* VISTA 1 Y 3: CANCIONES / GÉNEROS */}
        {(tabActiva === 'canciones' || tabActiva === 'generos') && (
          <div className="galeria-portadas" id="contenedor-catálogo">
            {cancionesFiltradas.length === 0 ? (
              <p>No se encontraron canciones para tu búsqueda.</p>
            ) : (
              cancionesFiltradas.map((cancion, index) => (
                <article key={cancion.id} className="tarjeta-item">
                  <span className="badge-numero">#{index + 1} · {cancion.genero}</span>
                  <img src={cancion.imagen} alt={cancion.titulo} width="100" />
                  <p className="tarjeta-texto">
                    <strong>{cancion.titulo}</strong>
                    <br />
                    <button
                      type="button"
                      className="btn-enlace"
                      onClick={() => irAArtista(cancion.artista)}
                    >
                      {cancion.artista}
                    </button>
                  </p>

                  <div className="controles-cancion">
                    <button
                      type="button"
                      className="btn-play-card"
                      title="Reproducir ahora"
                      onClick={() => setCancionActual(cancion)}
                    >
                      ▶ Reproducir
                    </button>
                    <div className="acciones-secundarias">
                      <button type="button" className="btn-mini" title="Añadir a la cola">+ Cola</button>
                      <button type="button" className="btn-mini" title="Añadir a favoritos">♡ Fav</button>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {/* VISTA 2: ARTISTAS */}
        {tabActiva === 'artistas' && (
          <div className="galeria-portadas">
            {artistasFiltrados.length === 0 ? (
              <p>No se encontraron artistas.</p>
            ) : (
              artistasFiltrados.map((artista) => (
                <article key={artista.id} className="tarjeta-item">
                  <span className="badge-numero">{artista.genero}</span>
                  <img src={artista.imagen} alt={artista.nombre} width="100" />
                  <p className="tarjeta-texto">
                    <strong>{artista.nombre}</strong>
                    <br />
                    <small>{artista.pais}</small>
                  </p>
                  <button
                    type="button"
                    className="btn-play-card"
                    onClick={() => irAArtista(artista.nombre)}
                  >
                    Ver perfil
                  </button>
                </article>
              ))
            )}
          </div>
        )}
      </section>

      <Sidebar />
    </main>
  );
}