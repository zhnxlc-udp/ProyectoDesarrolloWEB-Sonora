import mongoose from 'mongoose';

const esquemaUsuario = new mongoose.Schema({
    username: {
        type: String,
        required: true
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
    }
}, { timestamps: true });

export const Usuario = mongoose.model('Usuario', esquemaUsuario, 'usuarios');