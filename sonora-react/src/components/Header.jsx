export function Header({ setVista, usuario, onLogout }) {
  return (
    <header className="encabezado">
      <div className="logo">
        <img src="logonormal.png" alt="Logo Sonora" />
        <h1>Sonora | Reproductor musical</h1>
      </div>

      <div className="login">
        {usuario ? (
          <p>
            Hola, <strong>{usuario.username}</strong> ({usuario.rol}){' '}
            <button type="button" onClick={onLogout} className="btn-enlace">
              Cerrar sesión
            </button>
          </p>
        ) : (
          <p>
            Inicia sesión o regístrate{' '}
            <button type="button" onClick={() => setVista('login')} className="btn-enlace">
              aquí
            </button>
          </p>
        )}
      </div>
    </header>
  );
}