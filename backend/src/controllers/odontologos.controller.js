
import pool from "../config/database.js";

// ==========================================
// OBTENER TODOS LOS ODONTOLOGOS
// ==========================================
export const obtenerOdontologos = async (req, res) => {
  try {
    const resultado = await pool.query(`
      SELECT
        id_odontologo,
        nombres,
        apellidos,
        especialidad,
        dni,
        telefono,
        correo,
        estado
      FROM odontologos
      ORDER BY id_odontologo DESC
    `);

    res.status(200).json({
      mensaje: "Odontólogos obtenidos correctamente",
      total: resultado.rows.length,
      odontologos: resultado.rows,
    });

  } catch (error) {
    console.error("Error al obtener odontólogos:", error.message);

    res.status(500).json({
      mensaje: "Error al consultar los odontólogos",
    });
  }
};

// ==========================================
// REGISTRAR UN NUEVO ODONTOLOGO
// ==========================================
export const registrarOdontologo = async (req, res) => {
  try {
    const {
      nombres,
      apellidos,
      especialidad,
      dni,
      telefono,
      correo,
    } = req.body;

    // Validar campos obligatorios
    if (
      !nombres?.trim() ||
      !apellidos?.trim() ||
      !dni ||
      !especialidad?.trim()
    ) {
      return res.status(400).json({
        mensaje: "Completa los campos obligatorios",
      });
    }

    // Validar DNI
    if (!/^\d{8}$/.test(String(dni))) {
      return res.status(400).json({
        mensaje: "El DNI debe contener exactamente 8 dígitos",
      });
    }

    // Validar correo
    if (
      correo &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)
    ) {
      return res.status(400).json({
        mensaje: "El correo electrónico no es válido",
      });
    }

    const resultado = await pool.query(
      `INSERT INTO odontologos
        (nombres, apellidos, especialidad, dni, telefono, correo)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        nombres.trim(),
        apellidos.trim(),
        especialidad.trim(),
        String(dni),
        telefono?.trim() || null,
        correo?.trim() || null,
      ]
    );

    res.status(201).json({
      mensaje: "Odontólogo registrado correctamente",
      odontologo: resultado.rows[0],
    });

  } catch (error) {
    console.error("Error al registrar odontólogo:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        mensaje: "Ya existe un odontólogo registrado con ese DNI",
      });
    }

    res.status(500).json({
      mensaje: "Error interno al registrar el odontólogo",
    });
  }
};
