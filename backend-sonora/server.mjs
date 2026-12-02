import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';

const app = express();
app.use(express.json());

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