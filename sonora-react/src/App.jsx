import { useState } from 'react';
import './App.css';
import { Header } from './components/Header';
import { Navbar } from './components/Nav';
import { Home } from './components/Home';
import { Library } from './components/Library';
import { Login } from './components/Login';
import { ArtistProfile } from './components/ArtistProfile';
import { Reproductor } from './components/Reproductor';

function App() {
  const [vistaActual, setVistaActual] = useState('home');
  const [cancionActual, setCancionActual] = useState(null);
  const [artistaSeleccionado, setArtistaSeleccionado] = useState(null);

  const irAArtista = (nombreArtista) => {
    setArtistaSeleccionado(nombreArtista);
    setVistaActual('artist');
  };

  return (
    <div className="contenedor-sonora">
      <Header cambiarVista={setVistaActual} />
      <Navbar cambiarVista={setVistaActual} irAArtista={irAArtista} />

      {vistaActual === 'home' && (
        <Home setCancionActual={setCancionActual} irAArtista={irAArtista} />
      )}
      {vistaActual === 'library' && <Library />}
      {vistaActual === 'login' && <Login />}
      {vistaActual === 'artist' && (
        <ArtistProfile
          artistaSeleccionado={artistaSeleccionado}
          seleccionarArtista={setArtistaSeleccionado}
          setCancionActual={setCancionActual}
        />
      )}

      <Reproductor cancionActual={cancionActual} />
    </div>
  );
}

export default App;