
import express from "express";
import cors from "cors";
import pool from "./config/database.js";
import pacientesRoutes from "./routes/pacientes.routes.js";
import odontologosRoutes from "./routes/odontologos.routes.js";
import citasRoutes from "./routes/citas.routes.js";
import serviciosRoutes from "./routes/servicios.routes.js";
import ventasRoutes from "./routes/ventas.routes.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/servicios", serviciosRoutes);
app.use("/api/ventas", ventasRoutes);


// Ruta principal
app.get("/", (req, res) => {
  res.json({
    mensaje: "API del Centro Odontológico funcionando correctamente",
    estado: "Activo",
  });
});

// Comprobar conexión con PostgreSQL
app.get("/api/health/db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW() AS fecha");

    res.json({
      mensaje: "Conexión con PostgreSQL exitosa",
      estado: "Conectado",
      fecha: result.rows[0].fecha,
    });
  } catch (error) {
    console.error("Error de conexión:", error.message);

    res.status(500).json({
      mensaje: "No se pudo conectar con PostgreSQL",
    });
  }
});

// Rutas de pacientes
app.use("/api/pacientes", pacientesRoutes);
app.use("/api/odontologos", odontologosRoutes);
app.use("/api/citas", citasRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});
