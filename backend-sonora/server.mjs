import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';

const app = express();
app.use(express.json());

import session from 'express-session';
import MongoStore from 'connect-mongo';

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

const PORT = process.env.PORT || 3000;

await mongoose.connect(process.env.MONGODB_URI);
console.log('Conectado a MongoDB Atlas (base: sonora)');

app.listen(PORT, '127.0.0.1', () => {
    console.log(`Servidor corriendo en http://127.0.0.1:${PORT}`);
});