<img width="371" height="265" alt="Logo de Sonora" src="https://github.com/user-attachments/assets/f0943181-99a3-4c20-a0b5-84ef8c684812" />


# Sonora | Web Player
**Sonora** es una plataforma web de reproducción musical inspirada en la estética clásica de los años 2000, desarrollada con el fin de resolver la desincronización entre el reproductor, la cola, los favoritos, las playlists y el historial de cada usuario autenticado. Además, permite administrar el catálogo, los perfiles y las cuentas con permisos diferenciados por rol, manteniendo trazabilidad de cada reproducción.

## Equipo
* **Sebastián Vega**
* **Sebastián Carvajal**

**Profesor:** Marcos Fantoval  
**Entrega:** Entrega 3 — Diciembre 2026  
**Rama entregada:** `migracion-react`  
**Commit entregado (SHA):** `4a96b38`

## IMPORTANTE
Link con HTTPS (ENTREGA 3): https://udpsonora.duckdns.org  
Repositorio: https://github.com/zhnxlc-udp/ProyectoDesarrolloWEB-Sonora  
Link a la instancia de AWS: http://54.83.227.75/  (ENTREGA 2)

---

## Funcionalidades principales:
* **Catálogo dinámico con API de iTunes:** Búsqueda en tiempo real de canciones, álbumes y artistas, con reproducción de adelantos oficiales de 30 segundos y playlists recomendadas por género (Rock, Pop, Urbano, Indie, Hip Hop, Electrónica y Jazz).
* **Reproductor persistente:** Controles de reproducción, pausa, siguiente/anterior, barra de progreso, cola de reproducción e historial reciente almacenados en `localStorage` para mantener la música activa al navegar entre vistas.
* **Autenticación y sesiones seguras:** Registro e inicio de sesión con contraseñas encriptadas mediante `argon2` y sesiones persistentes guardadas en MongoDB.
* **Biblioteca personal:** Creación, edición y eliminación de playlists personalizadas, además de guardado de canciones favoritas asociadas a cada cuenta.
* **Perfiles de artistas:** Carga dinámica de canciones, álbumes y artistas relacionados.
* **Panel de Administración (RBAC):** Vista exclusiva para usuarios con rol `admin`, protegida en el backend con el middleware `requiereAdmin`. Permite visualizar métricas en tiempo real (usuarios totales por rol, playlists creadas y estado de MongoDB Atlas), listar cuentas registradas y eliminar usuarios (borrando sus playlists asociadas e impidiendo la autoeliminación).
* **Diseño responsivo:** Interfaz adaptada para escritorio y dispositivos móviles.

---

## ¿Qué se utilizó?
### Frontend:
* **React** + **Vite**
* CSS para estilos retro 2000s (basado en Windows XP)
* Fetch API con soporte de sesiones (`credentials: 'include'`)

### Backend (`backend-sonora/`)
* **Node.js** + **Express 5**
* **MongoDB Atlas** + **Mongoose**
* **argon2** (hashing de contraseñas)
* **express-session** + almacenamiento de sesiones en MongoDB

### Despliegue e Infraestructura
* **AWS EC2**
* **Nginx** (proxy inverso y caché de consultas)
* **PM2** (gestor de procesos en producción)
* **DuckDNS** + certificado **HTTPS**

---

## Estructura del proyecto

```text
ProyectoDesarrolloWEB-Sonora/
├── backend-sonora/
│   ├── .env.example          # Plantilla de variables de entorno
│   ├── .gitignore
│   ├── package.json
│   ├── playlist.mjs          # Modelo de Mongoose para playlists
│   ├── server.mjs            # Servidor Express, sesiones, API y middleware requiereAdmin
│   └── usuario.mjs           # Modelo de Mongoose para usuarios y favoritos
│
├── sonora-react/
│   ├── public/               # Recursos estáticos (logos, fondo, íconos y placeholder)
│   ├── src/
│   │   ├── components/
│   │   │   ├── Admin.jsx         # Panel de administración (resumen y gestión de usuarios)
│   │   │   ├── ArtistProfile.jsx # Vista de perfil de artista
│   │   │   ├── Header.jsx        # Encabezado y estado de sesión
│   │   │   ├── Home.jsx          # Pantalla de inicio y búsqueda
│   │   │   ├── Library.jsx       # Biblioteca personal (playlists y favoritos)
│   │   │   ├── Login.jsx         # Inicio de sesión y registro
│   │   │   ├── Nav.jsx           # Barra de navegación (con pestaña condicional de Admin)
│   │   │   ├── Reproductor.jsx   # Reproductor persistente inferior
│   │   │   └── Sidebar.jsx       # Barra lateral (cola e historial)
│   │   ├── services/
│   │   │   └── itunes.js         # Consultas a la API de iTunes
│   │   ├── App.css
│   │   ├── App.jsx               # Componente raíz y manejo de vistas/estado
│   │   ├── data.js               # Datos y configuración inicial del catálogo
│   │   └── main.jsx              # Punto de entrada de React
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## Instalación y ejecución local

**Requisitos:** Node.js (v18 o superior) y una cuenta/URI activa de MongoDB Atlas.

### 1. Clonar el repositorio
```bash
git clone -b migracion-react https://github.com/zhnxlc-udp/ProyectoDesarrolloWEB-Sonora.git
cd ProyectoDesarrolloWEB-Sonora
```

### 2. Configurar y levantar el backend
```bash
cd backend-sonora
npm install
cp .env.example .env
```
Edita `.env` con tus valores (`PORT`, `MONGODB_URI` y `SESSION_SECRET`) y luego inicia el servidor:
```bash
node server.mjs
```
El backend quedará corriendo en `http://localhost:3000`.

### 3. Levantar el frontend
En otra terminal, desde la raíz del proyecto:
```bash
cd sonora-react
npm install
npm run dev
```
Abre la aplicación en `http://localhost:5173`.

---

## Acceso al Panel de Administración

Por seguridad, todas las cuentas nuevas se registran con el rol `oyente`. Para probar el panel de administración:

1. Registra un usuario desde la interfaz de Sonora.
2. En **MongoDB Atlas**, abre la colección `usuarios` y cambia el campo `rol` de `"oyente"` a `"admin"`.
3. Cierra sesión y vuelve a iniciar sesión en Sonora para que aparezca la pestaña **Admin** en la barra de navegación.

---