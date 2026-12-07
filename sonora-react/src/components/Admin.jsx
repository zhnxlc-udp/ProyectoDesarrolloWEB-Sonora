import { useEffect, useState } from 'react';

export function Admin({ usuarioActual }) {
    const [resumen, setResumen] = useState(null);
    const [usuarios, setUsuarios] = useState([]);
    const [error, setError] = useState('');

    const cargar = async () => {
        try {
        const [r1, r2] = await Promise.all([
            fetch('/api/admin/resumen', { credentials: 'include' }),
            fetch('/api/admin/usuarios', { credentials: 'include' }),
        ]);
        if (!r1.ok || !r2.ok) throw new Error('Sin permisos de administrador.');
        setResumen(await r1.json());
        setUsuarios(await r2.json());
        } catch (e) {
        setError(e.message);
        }
    };

    useEffect(() => { cargar(); }, []);

    const eliminar = async (id, username) => {
        if (!window.confirm(`¿Eliminar a ${username}?`)) return;
        const res = await fetch(`/api/admin/usuarios/${id}`, {
        method: 'DELETE',
        credentials: 'include',
        });
        if (res.ok) cargar();
    };

    if (error) return <main className="pagina-central"><p>{error}</p></main>;
        if (!resumen) return <main className="pagina-central"><p>Cargando...</p></main>;

        return (
        <main className="pagina-central" style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
        <section className="barra-lateral" style={{ flex: 1 }}>
            <h2>Resumen</h2>
            <p>
            <strong>Usuarios:</strong> {resumen.totalUsuarios} ({resumen.roles.oyente} oyentes, {resumen.roles.admin} admins)
            </p>
            <p>
            <strong>Playlists:</strong> {resumen.totalPlaylists}
            </p>
            <p>
            <strong>DB:</strong> {resumen.db}
            </p>
        </section>

        <section className="barra-lateral" style={{ flex: 2 }}>
            <h2>Usuarios</h2>
            <table style={{ width: '100%', background: '#fff', borderCollapse: 'collapse' }}>
            <thead>
                <tr>
                <th>Usuario</th><th>Correo</th><th>Rol</th><th>Acción</th>
                </tr>
            </thead>
            <tbody>
                {usuarios.map((u) => (
                <tr key={u._id} style={{ borderTop: '1px solid #ddd', textAlign: 'center' }}>
                    <td>{u.username}</td>
                    <td>{u.email}</td>
                    <td>{u.rol}</td>
                    <td>
                    {usuarioActual?.id !== u._id ? (
                        <button onClick={() => eliminar(u._id, u.username)}>Eliminar</button>
                    ) : 'Tú'}
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        </section>
        </main>
    );
}