import { useEffect, useState } from 'react';
import './App.css';
import { Header } from './components/Header';
import Nav from './components/Nav';
import { Home } from './components/Home';
import { Library } from './components/Library';
import { Login } from './components/Login';
import { Admin } from './components/Admin';
import { ArtistProfile } from './components/ArtistProfile';
import { Reproductor } from './components/Reproductor';

export function App() {
  const [vista, setVista] = useState('inicio');
  const [usuario, setUsuario] = useState(null);
  const [listaReproduccion, setListaReproduccion] = useState([]);
  const [indiceActual, setIndiceActual] = useState(-1);
  const [artistaSeleccionado, setArtistaSeleccionado] = useState(null);

  const [cola, setCola] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sonora_cola')) || [];
    } catch {
      return [];
    }
  });

  const [historial, setHistorial] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sonora_historial')) || [];
    } catch {
      return [];
    }
  });

  const [favoritos, setFavoritos] = useState([]);

  useEffect(() => {
    localStorage.setItem('sonora_cola', JSON.stringify(cola));
  }, [cola]);

  useEffect(() => {
    localStorage.setItem('sonora_historial', JSON.stringify(historial));
  }, [historial]);

  useEffect(() => {
    fetch('/api/auth/me', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && (data.email || data.id)) {
          setUsuario(data);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!usuario) {
      setFavoritos([]);
      return;
    }

    fetch('/api/favoritos', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setFavoritos(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, [usuario]);

  const cerrarSesion = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } finally {
      setUsuario(null);
      setFavoritos([]);
      setVista('inicio');
    }
  };

  const registrarEnHistorial = (cancion) => {
    if (!cancion?.titulo) return;
    setHistorial((prev) => {
      const nuevo = { titulo: cancion.titulo, artista: cancion.artista };
      return [nuevo, ...prev].slice(0, 10);
    });
  };

  const cancionActual = indiceActual >= 0 ? listaReproduccion[indiceActual] : null;

  const seleccionarCancion = (cancion, lista = null) => {
    const normalizar = (c) => ({
      ...c,
      id: c.id || c.trackId,
      archivo: c.archivo || c.previewUrl,
    });

    const cancionNorm = normalizar(cancion);
    const nuevaLista = (lista && lista.length > 0 ? lista : [cancion]).map(normalizar);
    const idx = nuevaLista.findIndex((c) => c.id === cancionNorm.id);

    setListaReproduccion(nuevaLista);
    setIndiceActual(idx >= 0 ? idx : 0);
    registrarEnHistorial(cancionNorm);
  };

  const agregarACola = (cancion) => {
    const normalizada = {
      ...cancion,
      id: cancion.id || cancion.trackId,
      archivo: cancion.archivo || cancion.previewUrl,
    };
    setCola((prev) => [...prev, normalizada]);
  };

  const eliminarDeCola = (indice) => {
    setCola((prev) => prev.filter((_, i) => i !== indice));
  };

  const siguienteCancion = () => {
    if (cola.length > 0) {
      const [siguiente, ...resto] = cola;
      setCola(resto);
      seleccionarCancion(siguiente);
      return;
    }

    if (listaReproduccion.length === 0) return;
    const siguienteIdx = (indiceActual + 1) % listaReproduccion.length;
    setIndiceActual(siguienteIdx);
    registrarEnHistorial(listaReproduccion[siguienteIdx]);
  };

  const anteriorCancion = () => {
    if (listaReproduccion.length === 0) return;
    const anteriorIdx = (indiceActual - 1 + listaReproduccion.length) % listaReproduccion.length;
    setIndiceActual(anteriorIdx);
    registrarEnHistorial(listaReproduccion[anteriorIdx]);
  };

  const toggleFavorito = async (cancion) => {
    if (!usuario) {
      return { ok: false, mensaje: 'Inicia sesión para guardar canciones en favoritos.' };
    }

    const trackId = String(cancion.trackId || cancion.id);
    const yaEsFav = favoritos.some((f) => String(f.trackId) === trackId);

    try {
      if (yaEsFav) {
        const res = await fetch(`/api/favoritos/${encodeURIComponent(trackId)}`, {
          method: 'DELETE',
          credentials: 'include',
        });
        if (!res.ok) throw new Error();
        const data = await res.json();
        setFavoritos(data);
        return { ok: true, mensaje: `"${cancion.titulo}" quitada de favoritos.` };
      } else {
        const res = await fetch('/api/favoritos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            trackId,
            titulo: cancion.titulo,
            artista: cancion.artista,
            album: cancion.album || '',
            imagen: cancion.imagen || '',
            previewUrl: cancion.archivo || cancion.previewUrl || '',
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, mensaje: data.error || 'No se pudo agregar a favoritos.' };
        }
        setFavoritos(data);
        return { ok: true, mensaje: `"${cancion.titulo}" agregada a favoritos.` };
      }
    } catch {
      return { ok: false, mensaje: 'No se pudo actualizar tus favoritos.' };
    }
  };

  const irAArtista = (nombreArtista) => {
    setArtistaSeleccionado(nombreArtista);
    setVista('artista');
  };

  const propsSidebar = {
    cola,
    historial,
    onEliminarCola: eliminarDeCola,
    onReproducirCola: (cancion, indice) => {
      eliminarDeCola(indice);
      seleccionarCancion(cancion);
    },
  };

  return (
    <>
      <Header setVista={setVista} usuario={usuario} onLogout={cerrarSesion} />
      <Nav vista={vista} setVista={setVista} usuario={usuario} />

      {vista === 'inicio' && (
        <Home
          setCancionActual={seleccionarCancion}
          irAArtista={irAArtista}
          usuario={usuario}
          agregarACola={agregarACola}
          favoritos={favoritos}
          toggleFavorito={toggleFavorito}
          propsSidebar={propsSidebar}
        />
      )}

      {vista === 'artista' && (
        <ArtistProfile
          artistaSeleccionado={artistaSeleccionado}
          setCancionActual={seleccionarCancion}
          irAArtista={irAArtista}
          volverInicio={() => setVista('inicio')}
          usuario={usuario}
          agregarACola={agregarACola}
          favoritos={favoritos}
          toggleFavorito={toggleFavorito}
          propsSidebar={propsSidebar}
        />
      )}

      {vista === 'biblioteca' && (
        <Library
          setCancionActual={seleccionarCancion}
          usuario={usuario}
          favoritos={favoritos}
          toggleFavorito={toggleFavorito}
          agregarACola={agregarACola}
          propsSidebar={propsSidebar}
        />
      )}

      {vista === 'login' && (
        <Login
          setVista={setVista}
          onLoginExitoso={(usuarioLogueado) => {
            setUsuario(usuarioLogueado);
            setVista('inicio');
          }}
        />
      )}

      {vista === 'admin' && usuario?.rol === 'admin' && (
      <Admin usuarioActual={usuario} />
    )}

      <Reproductor
        cancionActual={cancionActual}
        irAArtista={irAArtista}
        onSiguiente={siguienteCancion}
        onAnterior={anteriorCancion}
      />
    </>
  );
}

export default App;