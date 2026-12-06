export function Sidebar({ cola = [], historial = [], onEliminarCola, onReproducirCola }) {
  return (
    <aside className="barra-lateral">
      <h3>Cola de reproducción ({cola.length})</h3>
      <ul id="lista-cola">
        {cola.length === 0 ? (
          <li>La cola está vacía.</li>
        ) : (
          cola.map((item, indice) => (
            <li
              key={`${item.id || item.trackId || item.titulo}-${indice}`}
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}
            >
              <span style={{ fontSize: '0.88rem' }}>
                {indice + 1}. <strong>{item.titulo}</strong> — {item.artista}
              </span>
              <span style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                {onReproducirCola && (
                  <button
                    type="button"
                    className="btn-mini"
                    style={{ flex: 'none', padding: '2px 6px' }}
                    title="Reproducir ahora"
                    onClick={() => onReproducirCola(item, indice)}
                  >
                    ▶
                  </button>
                )}
                {onEliminarCola && (
                  <button
                    type="button"
                    className="btn-mini"
                    style={{ flex: 'none', padding: '2px 6px' }}
                    title="Quitar de la cola"
                    onClick={() => onEliminarCola(indice)}
                  >
                    ✖
                  </button>
                )}
              </span>
            </li>
          ))
        )}
      </ul>

      <hr />

      <h3>Actividad reciente</h3>
      <ul id="lista-historial">
        {historial.length === 0 ? (
          <li>Sin reproducciones recientes.</li>
        ) : (
          historial.map((item, idx) => (
            <li key={`${item.titulo}-${idx}`} style={{ fontSize: '0.88rem' }}>
              <strong>{item.titulo}</strong> — {item.artista}
            </li>
          ))
        )}
      </ul>
    </aside>
  );
}