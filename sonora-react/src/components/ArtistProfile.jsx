import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { catalogoArtistas, catalogoCanciones } from '../data';

export function ArtistProfile({
  artistaSeleccionado,
  seleccionarArtista,
  setCancionActual,
  usuarioActual
}) {
  const [artistas, setArtistas] = useState(catalogoArtistas);
  const [filtroGenero, setFiltroGenero] = useState('Todos');
  const [editandoBio, setEditandoBio] = useState(false);
  const [nuevaBio, setNuevaBio] = useState('');

  const generosDisponibles = ['Todos', ...new Set(artistas.map((a) => a.genero))];

  // DIRECTORIO DE ARTISTAS (si no hay un artista elegido)
  if (!artistaSeleccionado) {
    const artistasFiltrados =
      filtroGenero === 'Todos'
        ? artistas
        : artistas.filter((a) => a.genero === filtroGenero);

    return (
      <main className="pagina-central">
        <section className="columna-principal">
          <h2>Explorar Artistas</h2>
          <p>Catálogo de artistas con licencias Creative Commons y distribución libre autorizada.</p>

          <div style={{ marginBottom: '15px' }}>
            <label htmlFor="filtro-genero-artista"><strong>Filtrar por género: </strong></label>
            <select
              id="filtro-genero-artista"
              value={filtroGenero}
              onChange={(e) => setFiltroGenero(e.target.value)}
            >
              {generosDisponibles.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>

          <div className="galeria-portadas">
            {artistasFiltrados.map((artista) => (
              <article key={artista.id}>
                <img src={artista.imagen} alt={artista.nombre} width="100" />
                <p>
                  <strong>{artista.nombre}</strong>
                  <br />
                  {artista.genero}
                </p>
                <button
                  type="button"
                  onClick={() => seleccionarArtista(artista.nombre)}
                >
                  Ver perfil
                </button>
              </article>
            ))}
          </div>
        </section>
        <Sidebar />
      </main>
    );
  }

  // 2. VISTA DE PERFIL
  const artista = artistas.find(
    (a) => a.nombre.toLowerCase() === artistaSeleccionado.toLowerCase()
  );

  if (!artista) {
    return (
      <main className="pagina-central">
        <section className="columna-principal">
          <h2>Artista no encontrado</h2>
          <button type="button" onClick={() => seleccionarArtista(null)}>
            ← Volver a todos los artistas
          </button>
        </section>
        <Sidebar />
      </main>
    );
  }

  // Solo canciones activas
  const cancionesDelArtista = catalogoCanciones.filter(
    (c) => c.artista.toLowerCase() === artista.nombre.toLowerCase() && c.activa
  );

  // Relacionado
  const relacionados = artistas.filter(
    (a) => a.genero === artista.genero && a.id !== artista.id
  );

  // Permiso de edición para rol Artista o Administrador
  const puedeEditar =
    !usuarioActual || ['Artista', 'Administrador', 'admin'].includes(usuarioActual.rol);

  const iniciarEdicion = () => {
    setNuevaBio(artista.biografia);
    setEditandoBio(true);
  };

  const guardarBio = (e) => {
    e.preventDefault();
    if (nuevaBio.trim().length < 10) return;

    setArtistas((prev) =>
      prev.map((a) =>
        a.id === artista.id ? { ...a, biografia: nuevaBio.trim() } : a
      )
    );
    setEditandoBio(false);
  };

  return (
    <main className="pagina-central">
      <section className="columna-principal">
        <button
          type="button"
          className="btn-enlace"
          onClick={() => {
            setEditandoBio(false);
            seleccionarArtista(null);
          }}
          style={{ marginBottom: '12px' }}
        >
          ← Volver a todos los artistas
        </button>

        {/* CABECERA Y BIOGRAFÍA */}
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
          <img
            src={artista.imagen}
            alt={artista.nombre}
            width="130"
            style={{ borderRadius: '12px', border: '1px solid #ddd' }}
          />
          <div style={{ flex: 1, minWidth: '220px' }}>
            <h2 style={{ marginTop: 0 }}>{artista.nombre}</h2>
            <p>
              <strong>Género:</strong> {artista.genero} | <strong>Origen:</strong> {artista.pais}
            </p>

            {!editandoBio ? (
              <>
                <p>{artista.biografia}</p>
                {puedeEditar && (
                  <button type="button" onClick={iniciarEdicion}>
                    Editar biografía
                  </button>
                )}
              </>
            ) : (
              <form onSubmit={guardarBio}>
                <textarea
                  value={nuevaBio}
                  onChange={(e) => setNuevaBio(e.target.value)}
                  rows="3"
                  required
                  minLength={10}
                  style={{ width: '100%', marginBottom: '8px' }}
                />
                <br />
                <button type="submit">Guardar cambios</button>{' '}
                <button type="button" onClick={() => setEditandoBio(false)}>
                  Cancelar
                </button>
              </form>
            )}
          </div>
        </div>

        <hr style={{ margin: '20px 0' }} />

        {/* ÁLBUMES */}
        <h3>Álbumes</h3>
        <ul>
          {artista.albumes.map((album) => (
            <li key={album}>{album}</li>
          ))}
        </ul>

        <hr style={{ margin: '20px 0' }} />

        {/* CANCIONES AUTORIZADAS */}
        <h3>Canciones autorizadas ({cancionesDelArtista.length})</h3>
        <div className="galeria-portadas">
          {cancionesDelArtista.map((cancion) => (
            <article key={cancion.id}>
              <img src={cancion.imagen} alt={cancion.titulo} width="100" />
              <p>
                <strong>{cancion.titulo}</strong>
                <br />
                {cancion.duracion} · {cancion.anio}
                <br />
                <small>{cancion.licencia} ({cancion.procedencia})</small>
              </p>
              <div className="controles-cancion">
                <button
                  type="button"
                  title="Reproducir ahora"
                  onClick={() => setCancionActual(cancion)}
                >
                  ▶ Reproducir
                </button>
              </div>
            </article>
          ))}
        </div>

        <hr style={{ margin: '20px 0' }} />

        {/* CONTENIDO RELACIONADO */}
        <h3>Artistas relacionados ({artista.genero})</h3>
        {relacionados.length === 0 ? (
          <p>No hay otros artistas registrados en este género.</p>
        ) : (
          <div className="galeria-portadas">
            {relacionados.map((rel) => (
              <article key={rel.id}>
                <img src={rel.imagen} alt={rel.nombre} width="90" />
                <p><strong>{rel.nombre}</strong></p>
                <button
                  type="button"
                  onClick={() => {
                    setEditandoBio(false);
                    seleccionarArtista(rel.nombre);
                  }}
                >
                  Ver perfil
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      <Sidebar />
    </main>
  );
}