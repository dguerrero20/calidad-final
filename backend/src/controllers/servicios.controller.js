
import pool from "../config/database.js";

// ==========================================
// OBTENER TODOS LOS TRATAMIENTOS ACTIVOS
// ==========================================
export const obtenerServicios = async (req, res) => {
  try {
    const resultado = await pool.query(
      `SELECT id_servicio, nombre, precio, descripcion
       FROM servicios
       WHERE activo = TRUE
       ORDER BY nombre ASC`
    );

    res.json({
      mensaje: "Tratamientos obtenidos correctamente",
      total: resultado.rows.length,
      servicios: resultado.rows,
    });

  } catch (error) {
    console.error("Error al obtener tratamientos:", error);

    res.status(500).json({
      mensaje: "Error al consultar los tratamientos",
    });
  }
};
