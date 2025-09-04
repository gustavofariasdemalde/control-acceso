const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
app.use(express.json());

const DATA_DIR = __dirname;
const USUARIOS_FILE = path.join(DATA_DIR, "usuarios.json");
const HISTORIAL_FILE = path.join(DATA_DIR, "historial.json");
const PENDING_FILE = path.join(DATA_DIR, "pending.json");

// --- Helpers ---
function leerArchivo(file, def) {
  try {
    return JSON.parse(fs.readFileSync(file));
  } catch {
    return def;
  }
}
function escribirArchivo(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// --- Cargar datos ---
let usuarios = leerArchivo(USUARIOS_FILE, []);
let accesos = leerArchivo(HISTORIAL_FILE, []);
let pendientes = leerArchivo(PENDING_FILE, []);

// --- API Usuarios ---
app.get("/api/usuarios", (req, res) => {
  res.json(usuarios);
});

app.post("/api/usuarios", (req, res) => {
  const { uid, nombre } = req.body;
  if (!uid || !nombre) return res.status(400).json({ error: "Faltan datos" });

  // Si ya estaba pendiente, eliminarla
  pendientes = pendientes.filter(p => p.uid !== uid);
  escribirArchivo(PENDING_FILE, pendientes);

  if (usuarios.find(u => u.uid === uid)) {
    return res.json({ status: "ya existe", uid, nombre });
  }
  usuarios.push({ uid, nombre });
  escribirArchivo(USUARIOS_FILE, usuarios);
  res.json({ status: "usuario registrado", uid, nombre });
});

// --- API Verificación ---
app.post("/api/verificar", (req, res) => {
  const { uid } = req.body;
  const usuario = usuarios.find(u => u.uid === uid);
  if (usuario) {
    res.json({ autorizado: true, nombre: usuario.nombre });
  } else {
    res.json({ autorizado: false });
  }
});

// --- API Accesos ---
app.get("/api/accesos", (req, res) => {
  res.json(accesos);
});

app.post("/api/accesos", (req, res) => {
  const evento = req.body;
  accesos.push(evento);
  escribirArchivo(HISTORIAL_FILE, accesos);
  res.json({ status: "ok", evento });
});

// --- API Pendientes ---
app.get("/api/pending", (req, res) => {
  res.json(pendientes);
});

app.post("/api/pending", (req, res) => {
  const { uid } = req.body;
  if (!uid) return res.status(400).json({ error: "Falta UID" });

  if (!pendientes.find(p => p.uid === uid) && !usuarios.find(u => u.uid === uid)) {
    pendientes.push({ uid });
    escribirArchivo(PENDING_FILE, pendientes);
  }
  res.json({ status: "pendiente registrado", uid });
});

// --- Servir frontend ---
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// --- Iniciar servidor ---
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor en puerto ${PORT}`);
});
