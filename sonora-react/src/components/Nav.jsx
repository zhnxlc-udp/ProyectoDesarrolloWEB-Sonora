export function Navbar({ cambiarVista, irAArtista }) {
  return (
    <nav>
      <button onClick={() => cambiarVista('home')} className="btn-enlace">Inicio</button> |
      <button onClick={() => irAArtista(null)} className="btn-enlace">Artistas</button> |
      <button onClick={() => cambiarVista('library')} className="btn-enlace">Biblioteca</button>
    </nav>
  );
}