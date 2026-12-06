import { useEffect, useState } from 'react';
import './App.css';
import { Header } from './components/Header';
import Nav from './components/Nav';
import { Home } from './components/Home';
import { Library } from './components/Library';
import { Login } from './components/Login';
import { ArtistProfile } from './components/ArtistProfile';
import { Reproductor } from './components/Reproductor';

export function App() {
  const [vista, setVista] = useState('inicio');
  const [usuario, setUsuario] = useState(null);
  const [listaReproduccion, setListaReproduccion] = useState([]);
  const [indiceActual, setIndiceActual] = useState(-1);
  const [artistaSeleccionado, setArtistaSeleccionado] = useState(null);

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

  const cerrarSesion = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } finally {
      setUsuario(null);
      setVista('inicio');
    }
  };

  const cancionActual = indiceActual >= 0 ? listaReproduccion[indiceActual] : null;

  const seleccionarCancion = (cancion, lista = null) => {
    const nuevaLista = lista && lista.length > 0 ? lista : [cancion];
    const idx = nuevaLista.findIndex((c) => c.id === cancion.id);
    setListaReproduccion(nuevaLista);
    setIndiceActual(idx >= 0 ? idx : 0);
  };

  const siguienteCancion = () => {
    if (listaReproduccion.length === 0) return;
    setIndiceActual((prev) => (prev + 1) % listaReproduccion.length);
  };

  const anteriorCancion = () => {
    if (listaReproduccion.length === 0) return;
    setIndiceActual((prev) => (prev - 1 + listaReproduccion.length) % listaReproduccion.length);
  };

  const irAArtista = (nombreArtista) => {
    setArtistaSeleccionado(nombreArtista);
    setVista('artista');
  };

  return (
    <>
      <Header setVista={setVista} usuario={usuario} onLogout={cerrarSesion} />
      <Nav vista={vista} setVista={setVista} />

      {vista === 'inicio' && (
        <Home
          setCancionActual={seleccionarCancion}
          irAArtista={irAArtista}
          usuario={usuario}
        />
      )}

      {vista === 'artista' && (
        <ArtistProfile
          artistaSeleccionado={artistaSeleccionado}
          setCancionActual={seleccionarCancion}
          irAArtista={irAArtista}
          volverInicio={() => setVista('inicio')}
        />
      )}

      {vista === 'biblioteca' && (
        <Library setCancionActual={seleccionarCancion} usuario={usuario} />
      )}

      {vista === 'login' && (
      <Login
        setVista={setVista}
        onLoginExitoso={(usuario) => {
          setUsuario(usuario);
          setVista('inicio');
        }}
      />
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