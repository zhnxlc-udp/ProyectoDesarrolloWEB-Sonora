import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import argon2 from 'argon2';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import path from 'path';
import { fileURLToPath } from 'url';
import { Usuario } from './usuario.mjs';
import { Playlist } from './playlist.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);
app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI,
        collectionName: 'sesiones'
    }),
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: false,
        maxAge: 1000 * 60 * 60 * 24 * 7
    }
}));

app.get('/api/salud', (req, res) => {
    res.json({
        ok: true,
        db: mongoose.connection.readyState === 1 ? 'conectada' : 'desconectada'
    });
});

app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, email, password, rol } = req.body;

        const cleanUser = typeof username === 'string' ? username.trim() : '';
        const cleanEmail = typeof email === 'string' ? email.toLowerCase().trim() : '';
        const cleanPass = typeof password === 'string' ? password.trim() : '';

        if (!cleanUser || cleanUser.length < 3 || /\s/.test(cleanUser)) {
            return res.status(400).json({ error: 'El nombre de usuario debe tener al menos 3 caracteres y sin espacios.' });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!cleanEmail || !emailRegex.test(cleanEmail)) {
            return res.status(400).json({ error: 'Ingresa un correo electrónico válido.' });
        }

        if (!cleanPass || cleanPass.length < 8) {
            return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres reales (no espacios).' });
        }

        const existe = await Usuario.findOne({ email: cleanEmail });
        if (existe) {
            return res.status(409).json({ error: 'Ese correo ya está registrado.' });
        }

        const rolSeguro = rol === 'artista' ? 'artista' : 'oyente';
        const passwordHash = await argon2.hash(cleanPass);

        const nuevoUsuario = await Usuario.create({
            username: cleanUser,
            email: cleanEmail,
            passwordHash,
            rol: rolSeguro
        });

        req.session.userId = nuevoUsuario._id;
        req.session.rol = nuevoUsuario.rol;

        res.status(201).json({
            id: nuevoUsuario._id,
            username: nuevoUsuario.username,
            email: nuevoUsuario.email,
            rol: nuevoUsuario.rol
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al registrar usuario.' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: 'Faltan credenciales.' });
        }

        const usuario = await Usuario.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
        if (!usuario) {
            return res.status(401).json({ error: 'Credenciales inválidas.' });
        }

        const valida = await argon2.verify(usuario.passwordHash, password);
        if (!valida) {
            return res.status(401).json({ error: 'Credenciales inválidas.' });
        }

        req.session.userId = usuario._id;
        req.session.rol = usuario.rol;

        res.json({
            id: usuario._id,
            username: usuario.username,
            email: usuario.email,
            rol: usuario.rol
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al iniciar sesión.' });
    }
});

app.get('/api/auth/me', async (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({ error: 'No autenticado.' });
    }
    const usuario = await Usuario.findById(req.session.userId);
    if (!usuario) {
        return res.status(401).json({ error: 'Usuario no encontrado.' });
    }
    res.json({
        id: usuario._id,
        username: usuario.username,
        email: usuario.email,
        rol: usuario.rol
    });
});

app.post('/api/auth/logout', (req, res) => {
    req.session.destroy(() => {
        res.clearCookie('connect.sid');
        res.json({ ok: true });
    });
});

function requiereAuth(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({ error: 'Debes iniciar sesión.' });
    }
    next();
}

function requiereAdmin(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({ error: 'Debes iniciar sesión.' });
    }
    if (req.session.rol !== 'admin') {
        return res.status(403).json({ error: 'Acceso denegado. Solo administradores.' });
    }
    next();
}

app.get('/api/playlists', requiereAuth, async (req, res) => {
    try {
        const playlists = await Playlist.find({ propietario: req.session.userId }).sort({ createdAt: -1 });
        res.json(playlists);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al obtener playlists.' });
    }
});

app.get('/api/playlists/:id', requiereAuth, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ error: 'ID de playlist inválido.' });
        }

        const playlist = await Playlist.findById(req.params.id);
        if (!playlist) {
            return res.status(404).json({ error: 'Playlist no encontrada.' });
        }

        const esDueno = playlist.propietario.toString() === req.session.userId.toString();
        if (!esDueno && req.session.rol !== 'admin') {
            return res.status(403).json({ error: 'No tienes permiso para ver esta playlist.' });
        }

        res.json(playlist);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al obtener la playlist.' });
    }
});

app.post('/api/playlists', requiereAuth, async (req, res) => {
    try {
        const { nombre, canciones } = req.body;
        if (!nombre || typeof nombre !== 'string' || nombre.trim().length < 2 || nombre.trim().length > 60) {
            return res.status(400).json({ error: 'El nombre debe tener entre 2 y 60 caracteres.' });
        }

        const nueva = await Playlist.create({
            nombre: nombre.trim(),
            propietario: req.session.userId,
            canciones: Array.isArray(canciones) ? canciones : []
        });

        res.status(201).json(nueva);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al crear la playlist.' });
    }
});

app.put('/api/playlists/:id', requiereAuth, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ error: 'ID de playlist inválido.' });
        }

        const playlist = await Playlist.findById(req.params.id);
        if (!playlist) {
            return res.status(404).json({ error: 'Playlist no encontrada.' });
        }

        const esDueno = playlist.propietario.toString() === req.session.userId.toString();
        if (!esDueno && req.session.rol !== 'admin') {
            return res.status(403).json({ error: 'No tienes permiso para editar esta playlist.' });
        }

        const { nombre, canciones } = req.body;
        if (nombre !== undefined) {
            if (typeof nombre !== 'string' || nombre.trim().length < 2 || nombre.trim().length > 60) {
                return res.status(400).json({ error: 'El nombre debe ser un texto de entre 2 y 60 caracteres.' });
            }
            playlist.nombre = nombre.trim();
        }
        if (Array.isArray(canciones)) playlist.canciones = canciones;

        await playlist.save();
        res.json(playlist);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al actualizar la playlist.' });
    }
});

app.delete('/api/playlists/:id', requiereAuth, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ error: 'ID de playlist inválido.' });
        }

        const playlist = await Playlist.findById(req.params.id);
        if (!playlist) {
            return res.status(404).json({ error: 'Playlist no encontrada.' });
        }

        const esDueno = playlist.propietario.toString() === req.session.userId.toString();
        if (!esDueno && req.session.rol !== 'admin') {
            return res.status(403).json({ error: 'No tienes permiso para eliminar esta playlist.' });
        }

        await playlist.deleteOne();
        res.json({ ok: true, id: playlist._id });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al eliminar la playlist.' });
    }
});

app.get('/api/favoritos', requiereAuth, async (req, res) => {
    try {
        const usuario = await Usuario.findById(req.session.userId);
        if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado.' });
        res.json(usuario.favoritos || []);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al obtener favoritos.' });
    }
});

app.post('/api/favoritos', requiereAuth, async (req, res) => {
    try {
        const { trackId, titulo, artista, album, imagen, previewUrl } = req.body;
        if (!trackId || !titulo || !artista || !previewUrl) {
            return res.status(400).json({ error: 'Faltan datos obligatorios de la canción.' });
        }

        const usuario = await Usuario.findById(req.session.userId);
        if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado.' });

        const yaExiste = usuario.favoritos.some((f) => f.trackId === String(trackId));
        if (yaExiste) {
            return res.status(409).json({ error: 'La canción ya está en tus favoritos.' });
        }

        usuario.favoritos.unshift({
            trackId: String(trackId),
            titulo,
            artista,
            album: album || '',
            imagen: imagen || '',
            previewUrl
        });

        await usuario.save();
        res.status(201).json(usuario.favoritos);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al agregar a favoritos.' });
    }
});

app.delete('/api/favoritos/:trackId', requiereAuth, async (req, res) => {
    try {
        const usuario = await Usuario.findById(req.session.userId);
        if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado.' });

        usuario.favoritos = usuario.favoritos.filter(
            (f) => f.trackId !== String(req.params.trackId)
        );

        await usuario.save();
        res.json(usuario.favoritos);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al quitar de favoritos.' });
    }
});

//Panel de administración.
app.get('/api/admin/resumen', requiereAdmin, async (req, res) => {
    try {
        const [totalUsuarios, totalPlaylists, porRol] = await Promise.all([
            Usuario.countDocuments(),
            Playlist.countDocuments(),
            Usuario.aggregate([
                { $group: { _id: '$rol', total: { $sum: 1 } } }
            ])
        ]);

        const roles = { oyente: 0, artista: 0, admin: 0 };
        for (const item of porRol) {
            if (item._id in roles) roles[item._id] = item.total;
        }

        res.json({
            totalUsuarios,
            totalPlaylists,
            roles,
            db: mongoose.connection.readyState === 1 ? 'conectada' : 'desconectada'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al obtener el resumen.' });
    }
});

app.get('/api/admin/usuarios', requiereAdmin, async (req, res) => {
    try {
        const usuarios = await Usuario.find()
            .select('username email rol createdAt')
            .sort({ createdAt: -1 });
        res.json(usuarios);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al listar usuarios.' });
    }
});

app.delete('/api/admin/usuarios/:id', requiereAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ error: 'ID de usuario inválido.' });
        }
        if (id === req.session.userId.toString()) {
            return res.status(400).json({ error: 'No puedes eliminar tu propia cuenta de administrador.' });
        }

        const eliminado = await Usuario.findByIdAndDelete(id);
        if (!eliminado) {
            return res.status(404).json({ error: 'Usuario no encontrado.' });
        }

        await Playlist.deleteMany({ propietario: id });

        res.json({ ok: true, id: eliminado._id });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al eliminar usuario.' });
    }
});

const PORT = process.env.PORT || 3000;

await mongoose.connect(process.env.MONGODB_URI);
console.log('Conectado a MongoDB Atlas (base: sonora)');

const distPath = path.join(__dirname, '../sonora-react/dist');
app.use(express.static(distPath));

app.get('/{*splat}', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, '127.0.0.1', () => {
    console.log(`Servidor corriendo en http://127.0.0.1:${PORT}`);
});