
import pool from "../config/database.js";

// ==========================================
// OBTENER TODAS LAS CITAS
// ==========================================
export const obtenerCitas = async (req, res) => {
  try {
    const resultado = await pool.query(`
      SELECT
        c.id_cita,
        c.id_paciente,
        c.id_odontologo,
        c.id_servicio,
        p.nombres || ' ' || p.apellidos AS paciente,
        o.nombres || ' ' || o.apellidos AS odontologo,
        c.fecha,
        c.hora,
        c.motivo,
        s.nombre AS servicio,
        s.precio,
        c.estado
      FROM citas c
      INNER JOIN pacientes p
        ON c.id_paciente = p.id_paciente
      INNER JOIN odontologos o
        ON c.id_odontologo = o.id_odontologo
      LEFT JOIN servicios s
        ON c.id_servicio = s.id_servicio
      ORDER BY c.fecha DESC, c.hora DESC
    `);

    res.json({
      mensaje: "Citas obtenidas correctamente",
      total: resultado.rows.length,
      citas: resultado.rows,
    });

  } catch (error) {
    console.error("Error al obtener citas:", error);

    res.status(500).json({
      mensaje: "Error al consultar las citas",
    });
  }
};

// ==========================================
// REGISTRAR NUEVA CITA
// ==========================================
export const registrarCita = async (req, res) => {
  try {
    const {
      id_paciente,
      id_odontologo,
      id_servicio,
      fecha,
      hora,
    } = req.body;

    // Validar campos obligatorios
    if (
      !id_paciente ||
      !id_odontologo ||
      !id_servicio ||
      !fecha ||
      !hora
    ) {
      return res.status(400).json({
        mensaje: "Todos los campos son obligatorios",
      });
    }

    // Verificar paciente
    const paciente = await pool.query(
      "SELECT id_paciente FROM pacientes WHERE id_paciente = $1",
      [id_paciente]
    );

    if (paciente.rowCount === 0) {
      return res.status(404).json({
        mensaje: "El paciente seleccionado no existe",
      });
    }

    // Verificar odontólogo activo
    const odontologo = await pool.query(
      `SELECT id_odontologo
       FROM odontologos
       WHERE id_odontologo = $1 AND estado = TRUE`,
      [id_odontologo]
    );

    if (odontologo.rowCount === 0) {
      return res.status(404).json({
        mensaje: "El odontólogo no existe o está inactivo",
      });
    }

    // Verificar tratamiento activo
    const servicio = await pool.query(
      `SELECT id_servicio, nombre, precio
       FROM servicios
       WHERE id_servicio = $1 AND activo = TRUE`,
      [id_servicio]
    );

    if (servicio.rowCount === 0) {
      return res.status(404).json({
        mensaje: "El tratamiento seleccionado no existe o está inactivo",
      });
    }

    // Verificar disponibilidad del odontólogo
    const ocupado = await pool.query(
      `SELECT id_cita
       FROM citas
       WHERE id_odontologo = $1
         AND fecha = $2
         AND hora = $3
         AND estado <> 'Cancelada'`,
      [id_odontologo, fecha, hora]
    );

    if (ocupado.rowCount > 0) {
      return res.status(409).json({
        mensaje: "El odontólogo ya tiene una cita en ese horario",
      });
    }

    // Registrar cita
    const resultado = await pool.query(
      `INSERT INTO citas
        (id_paciente, id_odontologo, id_servicio, fecha, hora, motivo, estado)
       VALUES ($1, $2, $3, $4, $5, $6, 'Pendiente')
       RETURNING *`,
      [
        id_paciente,
        id_odontologo,
        id_servicio,
        fecha,
        hora,
        servicio.rows[0].nombre,
      ]
    );

    res.status(201).json({
      mensaje: "Cita registrada correctamente",
      cita: resultado.rows[0],
    });

  } catch (error) {
    console.error("Error al registrar cita:", error);

    res.status(500).json({
      mensaje: "Error interno al registrar la cita",
    });
  }
};

// ==========================================
// ACTUALIZAR ESTADO DE UNA CITA
// ==========================================
export const actualizarEstadoCita = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    const estadosPermitidos = [
      "Pendiente",
      "Confirmada",
      "Atendida",
      "Cancelada",
    ];

    if (!estadosPermitidos.includes(estado)) {
      return res.status(400).json({
        mensaje: "Estado de cita no válido",
      });
    }

    const resultado = await pool.query(
      `UPDATE citas
       SET estado = $1
       WHERE id_cita = $2
       RETURNING *`,
      [estado, id]
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({
        mensaje: "Cita no encontrada",
      });
    }

    res.json({
      mensaje: "Estado de cita actualizado correctamente",
      cita: resultado.rows[0],
    });

  } catch (error) {
    console.error("Error al actualizar estado:", error);

    res.status(500).json({
      mensaje: "Error al actualizar el estado",
    });
  }
};

// ==========================================
// EDITAR UNA CITA
// ==========================================
export const editarCita = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      id_paciente,
      id_odontologo,
      id_servicio,
      fecha,
      hora,
    } = req.body;

    // Validar campos obligatorios
    if (
      !id_paciente ||
      !id_odontologo ||
      !id_servicio ||
      !fecha ||
      !hora
    ) {
      return res.status(400).json({
        mensaje: "Completa todos los campos obligatorios",
      });
    }

    // Comprobar que la cita existe
    const citaExistente = await pool.query(
      "SELECT id_cita, estado FROM citas WHERE id_cita = $1",
      [id]
    );

    if (citaExistente.rowCount === 0) {
      return res.status(404).json({
        mensaje: "La cita no existe",
      });
    }

    if (citaExistente.rows[0].estado === "Cancelada") {
      return res.status(400).json({
        mensaje: "No se puede editar una cita cancelada",
      });
    }

    // Comprobar paciente
    const paciente = await pool.query(
      "SELECT id_paciente FROM pacientes WHERE id_paciente = $1",
      [id_paciente]
    );

    if (paciente.rowCount === 0) {
      return res.status(404).json({
        mensaje: "El paciente seleccionado no existe",
      });
    }

    // Comprobar odontólogo activo
    const odontologo = await pool.query(
      `SELECT id_odontologo
       FROM odontologos
       WHERE id_odontologo = $1 AND estado = TRUE`,
      [id_odontologo]
    );

    if (odontologo.rowCount === 0) {
      return res.status(404).json({
        mensaje: "El odontólogo no existe o está inactivo",
      });
    }

    // Comprobar tratamiento activo
    const servicio = await pool.query(
      `SELECT id_servicio, nombre, precio
       FROM servicios
       WHERE id_servicio = $1 AND activo = TRUE`,
      [id_servicio]
    );

    if (servicio.rowCount === 0) {
      return res.status(404).json({
        mensaje: "El tratamiento seleccionado no existe o está inactivo",
      });
    }

    // Evitar horarios duplicados, excluyendo la cita actual
    const ocupado = await pool.query(
      `SELECT id_cita
       FROM citas
       WHERE id_odontologo = $1
         AND fecha = $2
         AND hora = $3
         AND estado <> 'Cancelada'
         AND id_cita <> $4`,
      [id_odontologo, fecha, hora, id]
    );

    if (ocupado.rowCount > 0) {
      return res.status(409).json({
        mensaje: "El odontólogo ya tiene una cita en ese horario",
      });
    }

    // Actualizar cita conservando su estado
    const resultado = await pool.query(
      `UPDATE citas
       SET id_paciente = $1,
           id_odontologo = $2,
           id_servicio = $3,
           fecha = $4,
           hora = $5,
           motivo = $6
       WHERE id_cita = $7
       RETURNING *`,
      [
        id_paciente,
        id_odontologo,
        id_servicio,
        fecha,
        hora,
        servicio.rows[0].nombre,
        id,
      ]
    );

    res.status(200).json({
      mensaje: "Cita actualizada correctamente",
      cita: resultado.rows[0],
    });

  } catch (error) {
    console.error("Error al editar cita:", error);

    res.status(500).json({
      mensaje: "Error interno al editar la cita",
    });
  }
};
