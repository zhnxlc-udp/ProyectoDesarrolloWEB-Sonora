const BASE_URL = '/api/itunes/search';

function formatearCancion(item) {
  return {
    id: `it-${item.trackId}`,
    titulo: item.trackName,
    artista: item.artistName,
    album: item.collectionName || 'Sencillo',
    anio: item.releaseDate ? item.releaseDate.slice(0, 4) : 'N/A',
    genero: item.primaryGenreName || 'General',
    imagen: item.artworkUrl100
      ? item.artworkUrl100.replace('100x100', '300x300')
      : '/placeholder.jpg',
    archivo: item.previewUrl,
    licencia: 'Preview oficial 30s – Apple iTunes Search API',
  };
}

export async function buscarEnItunes(termino, limite = 25) {
  const url = `${BASE_URL}?term=${encodeURIComponent(termino)}&media=music&entity=song&country=CL&limit=${limite}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Error HTTP ${res.status} al conectar con iTunes`);

  const data = await res.json();
  return (data.results || [])
    .filter((item) => item.previewUrl)
    .map(formatearCancion);
}

// Canciones, álbumes y artistas para ArtistProfile.jsx
export async function obtenerPerfilArtistaItunes(nombreArtista) {
  const pistas = await buscarEnItunes(nombreArtista, 20);
  const nombreLower = nombreArtista.toLowerCase();

  // Prioriza canciones exactas del artista
  const propias = pistas.filter((p) => p.artista.toLowerCase().includes(nombreLower));
  const canciones = propias.length > 0 ? propias : pistas;

  // Extrae álbumes sin repetir
  const albumes = Array.from(
    new Map(
      canciones.map((c) => [
        c.album,
        { nombre: c.album, imagen: c.imagen, anio: c.anio },
      ])
    ).values()
  );

  // Busca artistas relacionados según el género
  const generoPrincipal = canciones[0]?.genero || 'Pop';
  let relacionados = [];
  try {
    const similares = await buscarEnItunes(generoPrincipal, 15);
    relacionados = Array.from(
      new Set(
        similares
          .map((s) => s.artista)
          .filter((a) => a.toLowerCase() !== nombreLower)
      )
    ).slice(0, 5);
  } catch {
    relacionados = [];
  }

  return {
    nombre: canciones[0]?.artista || nombreArtista,
    genero: generoPrincipal,
    imagen: canciones[0]?.imagen || '/placeholder.jpg',
    licencia: 'Preview oficial 30s – Apple iTunes Search API',
    canciones,
    albumes,
    relacionados,
  };
}

export const ARTISTAS_DESTACADOS = [
  'Los Bunkers',
  'Los Prisioneros',
  'Mon Laferte',
  'Dua Lipa',
  'Bad Bunny',
  'Arctic Monkeys',
  'Kendrick Lamar',
  'Daft Punk',
  'Queen',
  'Miles Davis',
];

export const FILAS_PLAYLISTS = [
  {
    tituloFila: 'Recomendados para hoy',
    playlists: [
      { id: 'pl-rock-cl', nombre: 'Rock en Español', descripcion: 'Clásicos de Chile y Latinoamérica', query: 'Los Bunkers', genero: 'Rock' },
      { id: 'pl-pop-hits', nombre: 'Pop Global', descripcion: 'Los éxitos más escuchados hoy', query: 'Dua Lipa', genero: 'Pop' },
      { id: 'pl-urbano', nombre: 'Urbano & Reggaetón', descripcion: 'Ritmo latino sin parar', query: 'Bad Bunny', genero: 'Urbano' },
      { id: 'pl-indie', nombre: 'Indie & Alternativo', descripcion: 'Guitarras suaves y descubrimientos', query: 'Arctic Monkeys', genero: 'Indie' },
    ],
  },
  {
    tituloFila: 'Explorar por género y estado de ánimo',
    playlists: [
      { id: 'pl-hiphop', nombre: 'Hip-Hop Esencial', descripcion: 'Barras clásicas y actuales', query: 'Kendrick Lamar', genero: 'Hip-Hop' },
      { id: 'pl-elec', nombre: 'Electrónica & Focus', descripcion: 'Para programar y estudiar', query: 'Daft Punk', genero: 'Electrónica' },
      { id: 'pl-jazz', nombre: 'Jazz & Chill', descripcion: 'Ambiente relajado de fondo', query: 'Miles Davis', genero: 'Jazz' },
      { id: 'pl-rock-int', nombre: 'Rock Internacional', descripcion: 'Himnos de estadio y clásicos', query: 'Queen', genero: 'Rock' },
    ],
  },
];

export async function obtenerAlbumesDestacados(pais = 'cl', limite = 8) {
  const url = `https://itunes.apple.com/${pais}/rss/topalbums/limit=${limite}/json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('No se pudo cargar el Top de álbumes');
  const data = await res.json();

  const entradas = data.feed?.entry || [];

  return entradas.map((item) => {
    const imagenes = item['im:image'] || [];
    const imgGrande = imagenes[imagenes.length - 1]?.label || '';

    return {
      id: String(item.id?.attributes?.['im:id'] || ''),
      nombre: item['im:name']?.label || 'Sin título',
      artista: item['im:artist']?.label || 'Artista desconocido',
      genero: item.category?.attributes?.label || 'Top Álbum',
      anio: item['im:releaseDate']?.label?.slice(0, 4) || '',
      imagen: imgGrande
        ? imgGrande.replace(/\/\d+x\d+bb/, '/600x600bb')
        : '/placeholder.jpg',
    };
  });
}

export async function obtenerCancionesDeAlbum(collectionId) {
  const url = `https://itunes.apple.com/lookup?id=${encodeURIComponent(collectionId)}&entity=song`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Error al cargar el álbum');
  const data = await res.json();

  return (data.results || [])
    .filter((item) => item.wrapperType === 'track' && item.previewUrl)
    .map((track) => ({
      id: String(track.trackId),
      trackId: String(track.trackId),
      titulo: track.trackName,
      artista: track.artistName,
      album: track.collectionName || '',
      anio: track.releaseDate ? track.releaseDate.slice(0, 4) : '',
      imagen: track.artworkUrl100
        ? track.artworkUrl100.replace('100x100', '600x600')
        : '/placeholder.jpg',
      archivo: track.previewUrl,
      previewUrl: track.previewUrl,
    }));
}