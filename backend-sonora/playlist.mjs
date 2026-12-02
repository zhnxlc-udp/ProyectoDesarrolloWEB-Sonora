import mongoose from 'mongoose';

const esquemaCancionEmbebida = new mongoose.Schema({
    trackId: { type: String, required: true },
    titulo: { type: String, required: true, trim: true },
    artista: { type: String, required: true, trim: true },
    imagen: { type: String, default: '' },
    previewUrl: { type: String, required: true }
}, { _id: false });

const esquemaPlaylist = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 60
    },
    descripcion: {
        type: String,
        trim: true,
        maxlength: 200,
        default: ''
    },
    propietario: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },    
    canciones: [esquemaCancionEmbebida]
}, { timestamps: true });

export const Playlist = mongoose.model('Playlist', esquemaPlaylist, 'playlists');