
import pool from "../config/database.js";

// ==========================================
// OBTENER TODOS LOS PACIENTES
// ==========================================
export const obtenerPacientes = async (req, res) => {
  try {
    const resultado = await pool.query(`
      SELECT
        id_paciente,
        nombres,
        apellidos,
        dni,
        telefono,
        correo,
        fecha_nacimiento,
        alergias_medicamentos,
        antecedentes_medicos,
        observaciones
      FROM pacientes
      ORDER BY id_paciente DESC
    `);

    res.status(200).json({
      mensaje: "Pacientes obtenidos correctamente",
      total: resultado.rows.length,
      pacientes: resultado.rows,
    });

  } catch (error) {
    console.error("Error al obtener pacientes:", error.message);

    res.status(500).json({
      mensaje: "Error al consultar los pacientes",
    });
  }
};

// ==========================================
// OBTENER INFORMACIÓN DE UN PACIENTE
// ==========================================
export const obtenerPacientePorId = async (req, res) => {
  try {
    const { id } = req.params;

    const resultado = await pool.query(
      `SELECT *
       FROM pacientes
       WHERE id_paciente = $1`,
      [id]
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({
        mensaje: "Paciente no encontrado",
      });
    }

    res.status(200).json({
      mensaje: "Información del paciente obtenida correctamente",
      paciente: resultado.rows[0],
    });

  } catch (error) {
    console.error("Error al consultar paciente:", error.message);

    res.status(500).json({
      mensaje: "Error al consultar la información del paciente",
    });
  }
};

// ==========================================
// REGISTRAR UN NUEVO PACIENTE
// ==========================================
export const registrarPaciente = async (req, res) => {
  try {
    const {
      nombres,
      apellidos,
      dni,
      telefono,
      correo,
      fecha_nacimiento,
      alergias_medicamentos,
      antecedentes_medicos,
      observaciones,
    } = req.body;

    // Validar campos obligatorios
    if (!nombres?.trim() || !apellidos?.trim() || !dni) {
      return res.status(400).json({
        mensaje: "Nombres, apellidos y DNI son obligatorios",
      });
    }

    // Validar DNI
    if (!/^\d{8}$/.test(String(dni).trim())) {
      return res.status(400).json({
        mensaje: "El DNI debe contener exactamente 8 dígitos",
      });
    }

    // Validar correo
    if (
      correo?.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())
    ) {
      return res.status(400).json({
        mensaje: "El correo electrónico no tiene un formato válido",
      });
    }

    const resultado = await pool.query(
      `INSERT INTO pacientes
        (
          nombres,
          apellidos,
          dni,
          telefono,
          correo,
          fecha_nacimiento,
          alergias_medicamentos,
          antecedentes_medicos,
          observaciones
        )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        nombres.trim(),
        apellidos.trim(),
        String(dni).trim(),
        telefono?.trim() || null,
        correo?.trim() || null,
        fecha_nacimiento || null,
        alergias_medicamentos?.trim() || null,
        antecedentes_medicos?.trim() || null,
        observaciones?.trim() || null,
      ]
    );

    res.status(201).json({
      mensaje: "Paciente registrado correctamente",
      paciente: resultado.rows[0],
    });

  } catch (error) {
    console.error("Error al registrar paciente:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        mensaje: "Ya existe un paciente registrado con ese DNI",
      });
    }

    if (error.code === "23514" || error.code === "23502") {
      return res.status(400).json({
        mensaje: "Los datos proporcionados no son válidos",
      });
    }

    res.status(500).json({
      mensaje: "Error interno al registrar el paciente",
    });
  }
};

// ==========================================
// EDITAR INFORMACIÓN DE UN PACIENTE
// ==========================================
export const actualizarPaciente = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      nombres,
      apellidos,
      dni,
      telefono,
      correo,
      fecha_nacimiento,
      alergias_medicamentos,
      antecedentes_medicos,
      observaciones,
    } = req.body;

    // Validar campos obligatorios
    if (!nombres?.trim() || !apellidos?.trim() || !dni) {
      return res.status(400).json({
        mensaje: "Nombres, apellidos y DNI son obligatorios",
      });
    }

    // Validar DNI
    if (!/^\d{8}$/.test(String(dni).trim())) {
      return res.status(400).json({
        mensaje: "El DNI debe contener exactamente 8 dígitos",
      });
    }

    // Validar correo
    if (
      correo?.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())
    ) {
      return res.status(400).json({
        mensaje: "El correo electrónico no tiene un formato válido",
      });
    }

    const resultado = await pool.query(
      `UPDATE pacientes
       SET
         nombres = $1,
         apellidos = $2,
         dni = $3,
         telefono = $4,
         correo = $5,
         fecha_nacimiento = $6,
         alergias_medicamentos = $7,
         antecedentes_medicos = $8,
         observaciones = $9
       WHERE id_paciente = $10
       RETURNING *`,
      [
        nombres.trim(),
        apellidos.trim(),
        String(dni).trim(),
        telefono?.trim() || null,
        correo?.trim() || null,
        fecha_nacimiento || null,
        alergias_medicamentos?.trim() || null,
        antecedentes_medicos?.trim() || null,
        observaciones?.trim() || null,
        id,
      ]
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({
        mensaje: "Paciente no encontrado",
      });
    }

    res.status(200).json({
      mensaje: "Información del paciente actualizada correctamente",
      paciente: resultado.rows[0],
    });

  } catch (error) {
    console.error("Error al actualizar paciente:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        mensaje: "Ya existe otro paciente registrado con ese DNI",
      });
    }

    res.status(500).json({
      mensaje: "Error interno al actualizar el paciente",
    });
  }
};
