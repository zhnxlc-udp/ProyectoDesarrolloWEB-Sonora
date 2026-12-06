import { useEffect, useState } from 'react';
import { Sidebar } from './Sidebar';

export function Library({ setCancionActual, usuario }){

    const [playlists, setPlaylists] = useState([]);
    const [cargando, setCargando] = useState(false);
    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');

    const [nuevoNombre, setNuevoNombre] = useState('');

    const [editandoId, setEditandoId] = useState(null);
    const [editNombre, setEditNombre] = useState('');

    useEffect(() => {
        if (!usuario) {
            setPlaylists([]);
            return;
        }

        const cargarPlaylists = async () => {
            setCargando(true);
            setError('');
            try {
                const res = await fetch('/api/playlists', { credentials: 'include' });
                    if (!res.ok) throw new Error('No se pudieron cargar tus playlists.');
                const data = await res.json();
                setPlaylists(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setCargando(false);
            }
        };
        cargarPlaylists();
    }, [usuario]);

    const manejarCrear = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');

    if (nuevoNombre.trim().length < 2) {
        setError('El nombre debe tener al menos 2 caracteres.');
        return;
    }

    try {
        const res = await fetch('/api/playlists', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ nombre: nuevoNombre.trim() }),
        });

        const data = await res.json();
        if (!res.ok) {
            setError(data.error || 'Error al crear la playlist.');
            return;
        }

        setPlaylists((prev) => [data, ...prev]);
        setNuevoNombre('');
        setMensaje(`Playlist "${data.nombre}" creada con éxito.`);
        } catch {
        setError('No se pudo conectar con el servidor.');
        }
    };

    const iniciarEdicion = (pl) => {
        setEditandoId(pl._id);
        setEditNombre(pl.nombre);
        setMensaje('');
        setError('');
    };

    const manejarGuardarEdicion = async (id) => {
        if (editNombre.trim().length < 2) {
        setError('El nombre debe tener al menos 2 caracteres.');
        return;
        }

        try {
        const res = await fetch(`/api/playlists/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ nombre: editNombre.trim() }),
        });

        const data = await res.json();
        if (!res.ok) {
            setError(data.error || 'Error al actualizar la playlist.');
            return;
        }

        setPlaylists((prev) => prev.map((pl) => (pl._id === id ? data : pl)));
        setEditandoId(null);
        setMensaje(`Playlist "${data.nombre}" actualizada.`);
        } catch {
        setError('No se pudo conectar con el servidor.');
        }
    };

    const manejarEliminar = async (pl) => {
        const confirmar = window.confirm(`¿Eliminar la playlist "${pl.nombre}"?`);
        if (!confirmar) return;

        setMensaje('');
        setError('');

        try {
        const res = await fetch(`/api/playlists/${pl._id}`, {
            method: 'DELETE',
            credentials: 'include',
        });

        const data = await res.json();
        if (!res.ok) {
            setError(data.error || 'Error al eliminar la playlist.');
            return;
        }

        setPlaylists((prev) => prev.filter((item) => item._id !== pl._id));
        setMensaje(`Playlist "${pl.nombre}" eliminada.`);
        } catch {
        setError('No se pudo conectar con el servidor.');
        }
};
    
    return (
        <main className="pagina-central">
        <section className="columna-principal">
            <h2>Biblioteca | Mis favoritos</h2>
            <p id="mensaje-favoritos">Aún no tienes canciones en favoritos.</p>
            <div className="galeria-portadas" id="contenedor-favoritos" />

            <hr style={{ margin: '25px 0' }} />

            <h2>Mis Playlists</h2>

            {!usuario ? (
                <p>Inicia sesión para crear y administrar tus playlists en Sonora.</p>
            ) : (
            <>
                <form
                id="form-playlist"
                onSubmit={manejarCrear}
                className="barra-busqueda"
                style={{ marginBottom: '15px' }}
                noValidate
                >
                <label htmlFor="nombre-playlist" style={{ fontWeight: 600 }}>
                    Nueva playlist:
                </label>
                <input
                    type="text"
                    id="nombre-playlist"
                    placeholder="Ej: Rock para estudiar"
                    value={nuevoNombre}
                    onChange={(e) => setNuevoNombre(e.target.value)}
                    required
                    minLength={2}
                />
                <button type="submit" className="btn-play-card" style={{ width: 'auto', marginBottom: 0 }}>
                    + Crear Playlist
                </button>
                </form>

                {error && <p role="alert" style={{ color: '#b00020', fontWeight: 600 }}>{error}</p>}
                {mensaje && <p role="status" style={{ color: '#1E7B1E', fontWeight: 600 }}>{mensaje}</p>}

                {cargando ? (
                <p>Cargando tus playlists...</p>
                ) : playlists.length === 0 ? (
                <p>Todavía no has creado ninguna playlist.</p>
                ) : (
                <div className="lista-pistas" id="contenedor-playlists">
                    {playlists.map((pl) => (
                    <div key={pl._id} className="fila-pista">
                        {editandoId === pl._id ? (
                        <div style={{ flex: 1, display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                            <label htmlFor={`edit-pl-${pl._id}`} style={{ fontWeight: 600, fontSize: '0.85rem' }}>
                            Nuevo nombre:
                            </label>
                            <input
                            id={`edit-pl-${pl._id}`}
                            type="text"
                            value={editNombre}
                            onChange={(e) => setEditNombre(e.target.value)}
                            style={{ flex: 1, minWidth: '160px', padding: '6px 10px', borderRadius: '6px', border: '1px solid #87CEEB' }}
                            />
                            <button
                            type="button"
                            className="btn-play-card"
                            style={{ width: 'auto', marginBottom: 0, padding: '6px 12px' }}
                            onClick={() => manejarGuardarEdicion(pl._id)}
                            >
                            Guardar
                            </button>
                            <button
                            type="button"
                            className="btn-mini"
                            style={{ flex: 'none' }}
                            onClick={() => setEditandoId(null)}
                            >
                            Cancelar
                            </button>
                        </div>
                        ) : (
                        <>
                            <div className="pista-info">
                            <strong>{pl.nombre}</strong>
                            <br />
                            <span className="pista-album">
                                {pl.canciones?.length || 0} canciones
                            </span>
                            </div>
                            <div className="pista-acciones">
                            {pl.canciones?.length > 0 && (
                                <button
                                type="button"
                                className="btn-play-card"
                                style={{ width: 'auto', marginBottom: 0, padding: '6px 12px' }}
                                onClick={() => setCancionActual(pl.canciones[0], pl.canciones)}
                                >
                                ▶
                                </button>
                            )}
                            <button
                                type="button"
                                className="btn-mini"
                                onClick={() => iniciarEdicion(pl)}
                            >
                                Editar
                            </button>
                            <button
                                type="button"
                                className="btn-mini"
                                onClick={() => manejarEliminar(pl)}
                            >
                                Eliminar
                            </button>
                            </div>
                        </>
                        )}
                    </div>
                    ))}
                </div>
                )}
            </>
            )}
        </section>

        <Sidebar />
        </main>
    );
}