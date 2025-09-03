const express = require("express");
const path = require("path");

const app = express();
app.use(express.json());

// --- Datos en memoria (se pierden al reiniciar servidor) ---
let usuarios = []; // { uid, nombre }
let accesos = [];  // { uid, nombre, timestamp }

// --- API de Usuarios ---
app.get("/api/usuarios", (req, res) => {
  res.json(usuarios);
});

app.post("/api/usuarios", (req, res) => {
  const { uid, nombre } = req.body;
  if (!uid || !nombre) {
    return res.status(400).json({ error: "Faltan datos" });
  }
  // Evita duplicados
  if (usuarios.find(u => u.uid === uid)) {
    return res.json({ status: "ya existe", uid, nombre });
  }
  usuarios.push({ uid, nombre });
  res.json({ status: "usuario registrado", uid, nombre });
});

// --- API de Verificación ---
app.post("/api/verificar", (req, res) => {
  const { uid } = req.body;
  const usuario = usuarios.find(u => u.uid === uid);
  if (usuario) {
    res.json({ autorizado: true, nombre: usuario.nombre });
  } else {
    res.json({ autorizado: false });
  }
});

// --- API de Accesos ---
app.get("/api/accesos", (req, res) => {
  res.json(accesos);
});

app.post("/api/accesos", (req, res) => {
  const evento = req.body;
  accesos.push(evento);
  res.json({ status: "ok", evento });
});

// --- Servir frontend ---
app.use(express.static(path.join(__dirname, "public")));

// --- Redirigir raíz al login ---
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// --- Iniciar servidor ---
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor en puerto ${PORT}`);
});
