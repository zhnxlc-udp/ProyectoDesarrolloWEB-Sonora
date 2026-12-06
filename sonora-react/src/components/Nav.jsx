export default function Nav({ vista, setVista }) {
  return (
    <nav>
      <button
        type="button"
        className={vista === 'inicio' ? 'nav-activa' : ''}
        onClick={() => setVista('inicio')}
      >
        Inicio
      </button>
      {' | '}
      <button
        type="button"
        className={vista === 'artista' ? 'nav-activa' : ''}
        onClick={() => setVista('artista')}
      >
        Artistas
      </button>
      {' | '}
      <button
        type="button"
        className={vista === 'biblioteca' ? 'nav-activa' : ''}
        onClick={() => setVista('biblioteca')}
      >
        Biblioteca
      </button>
    </nav>
  );
}