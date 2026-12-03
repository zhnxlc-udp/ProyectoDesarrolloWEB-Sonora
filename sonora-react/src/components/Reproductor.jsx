import { useEffect, useRef, useState } from 'react';

export function Reproductor({ cancionActual, irAArtista, onSiguiente, onAnterior }) {
  const audioRef = useRef(null);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [tiempoActual, setTiempoActual] = useState(0);
  const [duracion, setDuracion] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !cancionActual?.archivo) return;

    audio.pause();
    audio.src = cancionActual.archivo;
    audio.currentTime = 0;
    setTiempoActual(0);
    audio.load();

    audio
      .play()
      .then(() => setReproduciendo(true))
      .catch((err) => {
        console.error('Error al reproducir pista:', err);
        setReproduciendo(false);
      });
  }, [cancionActual]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !cancionActual?.archivo) return;

    if (reproduciendo) {
      audio.pause();
      setReproduciendo(false);
    } else {
      audio
        .play()
        .then(() => setReproduciendo(true))
        .catch((err) => console.error('Error en play/pause:', err));
    }
  };

  const manejarCambioProgreso = (e) => {
    const nuevoTiempo = Number(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = nuevoTiempo;
      setTiempoActual(nuevoTiempo);
    }
  };

  const formatearTiempo = (segundos) => {
    if (!segundos || isNaN(segundos)) return '0:00';
    const mins = Math.floor(segundos / 60);
    const segs = Math.floor(segundos % 60);
    return `${mins}:${segs < 10 ? '0' : ''}${segs}`;
  };

  return (
    <footer className="reproductor">
      <audio
        ref={audioRef}
        onTimeUpdate={() => setTiempoActual(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuracion(audioRef.current?.duration || 0)}
        onEnded={() => {
          setReproduciendo(false);
          if (onSiguiente) onSiguiente();
        }}
      />

      <div className="info-cancion">
        {cancionActual ? (
          <p>
            <strong>{cancionActual.titulo}</strong>
            <br />
            {irAArtista ? (
              <button
                type="button"
                className="btn-enlace-reproductor"
                onClick={() => irAArtista(cancionActual.artista)}
              >
                {cancionActual.artista}
              </button>
            ) : (
              <span>{cancionActual.artista}</span>
            )}
          </p>
        ) : (
          <p>
            <strong>Sin reproducir</strong>
            <br />
            <span>Selecciona una pista</span>
          </p>
        )}
      </div>

      <div className="centro-reproductor">
        <div className="controles-reproduccion">
          <button
            type="button"
            className="btn-control"
            title="Canción anterior"
            onClick={onAnterior}
            disabled={!cancionActual}
          >
            ⏮
          </button>

          <button
            type="button"
            className="btn-control btn-play"
            title={reproduciendo ? 'Pausar' : 'Reproducir'}
            onClick={togglePlay}
          >
            {reproduciendo ? '⏸' : '▶'}
          </button>

          <button
            type="button"
            className="btn-control"
            title="Siguiente canción"
            onClick={onSiguiente}
            disabled={!cancionActual}
          >
            ⏭
          </button>
        </div>

        <div className="progreso-contenedor">
          <span className="tiempo-texto">{formatearTiempo(tiempoActual)}</span>
          <input
            type="range"
            className="barra-progreso"
            min="0"
            max={duracion || 0}
            value={tiempoActual}
            onChange={manejarCambioProgreso}
            disabled={!cancionActual}
          />
          <span className="tiempo-texto">{formatearTiempo(duracion)}</span>
        </div>
      </div>

      <div className="cierre-pagina">
        <p>Sonora · Web Player UDP</p>
      </div>
    </footer>
  );
}