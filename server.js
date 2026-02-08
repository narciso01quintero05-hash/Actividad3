const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs').promises;
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3000;
const SECRET_KEY = 'clave_secreta_super_segura';

// Middlewares
app.use(bodyParser.json());

// Rutas a archivos
const tareasPath = path.join(__dirname, 'tareas.json');
const usuariosPath = path.join(__dirname, 'usuarios.json');

// ---------- UTILIDADES ----------
async function leerJSON(ruta) {
  try {
    const data = await fs.readFile(ruta, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function escribirJSON(ruta, data) {
  await fs.writeFile(ruta, JSON.stringify(data, null, 2));
}

// ---------- MIDDLEWARE AUTH ----------
function authMiddleware(req, res, next) {
  const token = req.headers['authorization'];

  if (!token) {
    return res.status(401).json({ mensaje: 'Token requerido' });
  }

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.usuario = decoded;
    next();
  } catch {
    res.status(401).json({ mensaje: 'Token inválido' });
  }
}

// ---------- RUTA BASE ----------
app.get('/', (req, res) => {
  res.send('API de tareas funcionando');
});

// ---------- AUTH ----------
app.post('/register', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ mensaje: 'Faltan datos' });
    }

    const usuarios = await leerJSON(usuariosPath);
    const existe = usuarios.find(u => u.username === username);
    if (existe) {
      return res.status(400).json({ mensaje: 'Usuario ya existe' });
    }

    const hash = await bcrypt.hash(password, 10);
    usuarios.push({ id: Date.now(), username, password: hash });
    await escribirJSON(usuariosPath, usuarios);

    res.status(201).json({ mensaje: 'Usuario registrado' });
  } catch (error) {
    next(error);
  }
});

app.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const usuarios = await leerJSON(usuariosPath);
    const usuario = usuarios.find(u => u.username === username);

    if (!usuario) {
      return res.status(401).json({ mensaje: 'Credenciales incorrectas' });
    }

    const valido = await bcrypt.compare(password, usuario.password);
    if (!valido) {
      return res.status(401).json({ mensaje: 'Credenciales incorrectas' });
    }

    const token = jwt.sign(
      { id: usuario.id, username: usuario.username },
      SECRET_KEY,
      { expiresIn: '1h' }
    );

    res.json({ token });
  } catch (error) {
    next(error);
  }
});

// ---------- CRUD TAREAS (PROTEGIDO) ----------
app.get('/tareas', authMiddleware, async (req, res, next) => {
  try {
    const tareas = await leerJSON(tareasPath);
    res.json(tareas);
  } catch (error) {
    next(error);
  }
});

app.post('/tareas', authMiddleware, async (req, res, next) => {
  try {
    const { titulo, descripcion } = req.body;
    if (!titulo || !descripcion) {
      return res.status(400).json({ mensaje: 'Faltan datos' });
    }

    const tareas = await leerJSON(tareasPath);
    const nuevaTarea = { id: Date.now(), titulo, descripcion };
    tareas.push(nuevaTarea);
    await escribirJSON(tareasPath, tareas);

    res.status(201).json(nuevaTarea);
  } catch (error) {
    next(error);
  }
});

app.put('/tareas/:id', authMiddleware, async (req, res, next) => {
  try {
    const tareas = await leerJSON(tareasPath);
    const tarea = tareas.find(t => t.id == req.params.id);

    if (!tarea) {
      return res.status(404).json({ mensaje: 'Tarea no encontrada' });
    }

    tarea.titulo = req.body.titulo || tarea.titulo;
    tarea.descripcion = req.body.descripcion || tarea.descripcion;
    await escribirJSON(tareasPath, tareas);

    res.json(tarea);
  } catch (error) {
    next(error);
  }
});

app.delete('/tareas/:id', authMiddleware, async (req, res, next) => {
  try {
    let tareas = await leerJSON(tareasPath);
    tareas = tareas.filter(t => t.id != req.params.id);
    await escribirJSON(tareasPath, tareas);

    res.json({ mensaje: 'Tarea eliminada' });
  } catch (error) {
    next(error);
  }
});

// ---------- MANEJO DE ERRORES ----------
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ mensaje: 'Error del servidor' });
});

// ---------- SERVIDOR ----------
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
