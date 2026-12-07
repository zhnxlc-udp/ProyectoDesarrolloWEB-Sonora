import mongoose from 'mongoose';

const esquemaFavorito = new mongoose.Schema({
    trackId: { type: String, required: true },
    titulo: { type: String, required: true, trim: true },
    artista: { type: String, required: true, trim: true },
    album: { type: String, default: '' },
    imagen: { type: String, default: '' },
    previewUrl: { type: String, required: true }
}, { _id: false });

const esquemaUsuario = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        trim: true,
        minlength: 3
    },
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
        unique: true
    },
    passwordHash: {
        type: String,
        required: true,
        select: false
    },    
    rol: {
        type: String,
        enum: ['oyente', 'artista', 'admin'],
        default: 'oyente'
    },
    favoritos: {
        type: [esquemaFavorito],
        default: []
    }
}, { timestamps: true });

export const Usuario = mongoose.model('Usuario', esquemaUsuario, 'usuarios');