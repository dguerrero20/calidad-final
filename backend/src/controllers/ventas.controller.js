import pool from "../config/database.js";

// Obtener ventas
export const obtenerVentas = async (req, res) => {
  try {
    const query = `
      SELECT
        v.id_venta,
        v.id_cita,
        v.monto,
        v.estado_pago,
        v.fecha_venta,
        v.fecha_pago,
        p.nombres || ' ' || p.apellidos AS paciente,
        o.nombres || ' ' || o.apellidos AS odontologo,
        s.nombre AS servicio,
        s.precio
      FROM ventas v
      INNER JOIN citas c ON v.id_cita = c.id_cita
      INNER JOIN pacientes p ON c.id_paciente = p.id_paciente
      INNER JOIN odontologos o ON c.id_odontologo = o.id_odontologo
      LEFT JOIN servicios s ON c.id_servicio = s.id_servicio
      ORDER BY v.id_venta DESC
    `;

    const resultado = await pool.query(query);

    res.json({
      mensaje: "Ventas obtenidas correctamente",
      ventas: resultado.rows,
    });
  } catch (error) {
    console.error("Error al obtener ventas:", error);
    res.status(500).json({
      mensaje: "Error al obtener las ventas",
    });
  }
};

// Generar ventas de citas atendidas
export const generarVentas = async (req, res) => {
  try {
    const query = `
      INSERT INTO ventas (id_cita, monto)
      SELECT
        c.id_cita,
        s.precio
      FROM citas c
      INNER JOIN servicios s
        ON c.id_servicio = s.id_servicio
      WHERE c.estado = 'Atendida'
        AND NOT EXISTS (
          SELECT 1
          FROM ventas v
          WHERE v.id_cita = c.id_cita
        )
      RETURNING *
    `;

    const resultado = await pool.query(query);

    res.json({
      mensaje: "Ventas generadas correctamente",
      ventas: resultado.rows,
    });
  } catch (error) {
    console.error("Error al generar ventas:", error);
    res.status(500).json({
      mensaje: "Error al generar las ventas",
    });
  }
};

// Confirmar pago
export const confirmarPago = async (req, res) => {
  try {
    const { id } = req.params;

    const query = `
      UPDATE ventas
      SET
        estado_pago = 'Pagado',
        fecha_pago = CURRENT_TIMESTAMP
      WHERE id_venta = $1
        AND estado_pago = 'Pendiente'
      RETURNING *
    `;

    const resultado = await pool.query(query, [id]);

    if (resultado.rowCount === 0) {
      return res.status(404).json({
        mensaje: "Venta no encontrada o ya fue pagada",
      });
    }

    res.json({
      mensaje: "Pago confirmado correctamente",
      venta: resultado.rows[0],
    });
  } catch (error) {
    console.error("Error al confirmar pago:", error);
    res.status(500).json({
      mensaje: "Error al confirmar el pago",
    });
  }
};