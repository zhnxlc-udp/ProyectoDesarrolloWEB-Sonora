import { useEffect, useRef, useState } from 'react';

export function Reproductor({ cancionActual }) {
  const audioRef = useRef(null);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [tiempoActual, setTiempoActual] = useState(0);
  const [duracion, setDuracion] = useState(0);

  useEffect(() => {
    if (cancionActual && audioRef.current) {
      audioRef.current.load();
      audioRef.current
        .play()
        .then(() => setReproduciendo(true))
        .catch(() => setReproduciendo(false));
    }
  }, [cancionActual]);

  const togglePlay = () => {
    if (!audioRef.current || !cancionActual) return;
    if (reproduciendo) {
      audioRef.current.pause();
      setReproduciendo(false);
    } else {
      audioRef.current.play();
      setReproduciendo(true);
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
        src={cancionActual ? cancionActual.archivo : ''}
        onTimeUpdate={() => setTiempoActual(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuracion(audioRef.current?.duration || 0)}
        onEnded={() => setReproduciendo(false)}
      />

      {/* Izquierda: info de la canción */}
      <div className="info-cancion">
        {cancionActual ? (
          <p>
            <strong>{cancionActual.titulo}</strong>
            <br />
            <span>{cancionActual.artista}</span>
          </p>
        ) : (
          <p>
            <strong>Sin reproducir</strong>
            <br />
            <span>Selecciona una pista</span>
          </p>
        )}
      </div>

      {/* Centro: controles + barra de progreso */}
      <div className="centro-reproductor">
        <div className="controles-reproduccion">
          <button
            type="button"
            className="btn-control"
            title="Retroceder 10s"
            onClick={() => {
              if (audioRef.current) audioRef.current.currentTime = Math.max(0, tiempoActual - 10);
            }}
          >
            ⏪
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
            title="Adelantar 10s"
            onClick={() => {
              if (audioRef.current) audioRef.current.currentTime = Math.min(duracion, tiempoActual + 10);
            }}
          >
            ⏩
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

      {/* Derecha: cierre */}
      <div className="cierre-pagina">
        <p>Sonora · Web Player UDP</p>
      </div>
    </footer>
  );
}