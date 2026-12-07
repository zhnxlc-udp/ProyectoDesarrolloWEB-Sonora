import {useState} from 'react';

export function Login({ onLoginExitoso }) {
  const [emailLogin, setEmailLogin] = useState('');
  const [passLogin, setPassLogin] = useState('');
  const [msgLogin, setMsgLogin] = useState('');

  const [regNombre, setRegNombre] = useState('');
  const [regNac, setRegNac] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regRol, setRegRol] = useState('oyente');
  const [msgRegistro, setMsgRegistro] = useState('');



  const manejarLogin = async (e) => {
    e.preventDefault();
    setMsgLogin('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: emailLogin, password: passLogin }),
      });

      const data = await res.json();
      if (!res.ok) {
        setMsgLogin(data.error || 'Error al iniciar sesión.');
        return;
      }

      onLoginExitoso(data);
    } catch {
      setMsgLogin('No se pudo conectar con el servidor.');
    }
  };



  const manejarRegistro = async (e) => {
    e.preventDefault();
    setMsgRegistro('');

    const cleanUser = regNombre.trim();
    const cleanEmail = regEmail.trim();
    const cleanPass = regPass.trim();

    if (cleanUser.length < 3 || /\s/.test(cleanUser)) {
      setMsgRegistro('El nombre de usuario debe tener al menos 3 caracteres y sin espacios.');
      return;
    }

    if (cleanPass.length < 8) {
      setMsgRegistro('La contraseña debe tener al menos 8 caracteres reales (no espacios).');
      return;
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          username: cleanUser,
          fechaNacimiento: regNac,
          email: cleanEmail,
          password: cleanPass,
          rol: regRol,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setMsgRegistro(data.error || 'Error al registrar usuario.');
        return;
      }

      setMsgRegistro('¡Cuenta creada con éxito! Ya puedes iniciar sesión.');
      setRegNombre('');
      setRegNac('');
      setRegEmail('');
      setRegPass('');
    } catch {
      setMsgRegistro('No se pudo conectar con el servidor.');
    }
  };



  return (
    <main className="pagina-central">
      {/* INICIAR SESIÓN */}
      <section className="barra-lateral">
        <h2>Iniciar Sesión</h2>
        <p>Ingresa los datos de tu cuenta.</p>
        <form id="form-login" onSubmit={manejarLogin}>
          <label htmlFor="correo">Correo:</label><br />
          <input 
            type="email" 
            id="correo" 
            required 
            value={emailLogin}
            onChange={(e) => setEmailLogin(e.target.value)}
            style={{ width: '90%', marginBottom: '10px' }} 
          /><br />
          
          <label htmlFor="pass">Contraseña:</label><br />
          <input
            type="password"
            id="pass"
            required
            value={passLogin}
            onChange={(e) => setPassLogin(e.target.value)}
            style={{ width: '90%', marginBottom: '20px' }}
          /><br />
          
          {msgLogin && <p id="mensaje-login" style={{ color: '#b00020', fontWeight: 600 }}>{msgLogin}</p>}
          <button type="submit" className="btn-play-card" style={{ width: 'auto' }}>
            Ingresar
          </button>
        </form>
      </section>

      {/* REGISTRO DE CUENTA */}
      <section className="barra-lateral">
        <h2>Crear Cuenta</h2>
        <p>¿Aún no tienes cuenta? ¡Súmate a la comunidad de Sonora!</p>
        <form id="form-registro" onSubmit={manejarRegistro}>
          <label htmlFor="reg-nombre">Nombre de usuario:</label><br />
          <input
            type="text"
            id="reg-nombre"
            required
            minLength={3}
            value={regNombre}
            onChange={(e) => setRegNombre(e.target.value)}
            style={{ width: '90%', marginBottom: '10px' }}
          /><br />

          <label htmlFor="reg-nac">Fecha de nacimiento:</label><br />
          <input
            type="date"
            id="reg-nac"
            max="2026-01-01"
            required
            value={regNac}
            onChange={(e) => setRegNac(e.target.value)}
            style={{ width: '90%', marginBottom: '10px' }}
          /><br />

          <label htmlFor="reg-correo">Correo:</label><br />
          <input
            type="email"
            id="reg-correo"
            required
            value={regEmail}
            onChange={(e) => setRegEmail(e.target.value)}
            style={{ width: '90%', marginBottom: '10px' }}
          /><br />
          
          <label htmlFor="reg-pass">Contraseña:</label><br />
          <input
            type="password"
            id="reg-pass"
            required
            minLength={8}
            value={regPass}
            onChange={(e) => setRegPass(e.target.value)}
            style={{ width: '90%', marginBottom: '10px' }}
          /><br />

          <label htmlFor="reg-rol">Rol en Sonora:</label><br />
          <select
            id="reg-rol"
            required
            value={regRol}
            onChange={(e) => setRegRol(e.target.value)}
            style={{ width: '90%', marginBottom: '20px' }}
          >
            <option value="oyente">Oyente</option>
            <option value="artista">Artista o editor</option>
          </select><br />

          {msgRegistro && <p id="mensaje-registro" style={{ fontWeight: 600 }}>{msgRegistro}</p>}
          <button type="submit" className="btn-play-card" style={{ width: 'auto' }}>
            Registrarse
          </button>
        </form>
      </section>
    </main>
  );
}