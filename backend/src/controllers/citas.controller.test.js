
import { describe, it, expect, vi, beforeEach } from "vitest";

// Simular conexión a PostgreSQL
vi.mock("../config/database.js", () => ({
  default: {
    query: vi.fn(),
  },
}));

import pool from "../config/database.js";

import {
  obtenerCitas,
  registrarCita,
  actualizarEstadoCita,
  editarCita,
} from "./citas.controller.js";

// Simular respuesta de Express
const crearResponse = () => {
  const res = {};

  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);

  return res;
};

describe("Pruebas unitarias del módulo de citas", () => {

  beforeEach(() => {
    vi.resetAllMocks();
  });

  // PU-01: Campos obligatorios
  it("Debe rechazar una cita sin paciente", async () => {
    const req = {
      body: {
        id_paciente: "",
        id_odontologo: 1,
        fecha: "2026-12-15",
        hora: "10:00",
        motivo: "Limpieza dental",
      },
    };

    const res = crearResponse();

    await registrarCita(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(pool.query).not.toHaveBeenCalled();
  });

  // PU-02: Paciente inexistente
  it("Debe rechazar una cita si el paciente no existe", async () => {
    pool.query.mockResolvedValueOnce({
      rowCount: 0,
      rows: [],
    });

    const req = {
      body: {
        id_paciente: 99,
        id_odontologo: 1,
        fecha: "2026-12-15",
        hora: "10:00",
        motivo: "Limpieza dental",
      },
    };

    const res = crearResponse();

    await registrarCita(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  // PU-03: Horario duplicado
  it("Debe rechazar una cita cuando el odontólogo está ocupado", async () => {
    pool.query
      .mockResolvedValueOnce({ rowCount: 1, rows: [{}] })
      .mockResolvedValueOnce({ rowCount: 1, rows: [{}] })
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [{ id_cita: 5 }],
      });

    const req = {
      body: {
        id_paciente: 1,
        id_odontologo: 1,
        fecha: "2026-12-15",
        hora: "10:00",
        motivo: "Limpieza dental",
      },
    };

    const res = crearResponse();

    await registrarCita(req, res);

    expect(res.status).toHaveBeenCalledWith(409);
  });

  // PU-04: Estado inválido
  it("Debe rechazar un estado de cita inválido", async () => {
    const req = {
      params: { id: 1 },
      body: { estado: "Finalizada" },
    };

    const res = crearResponse();

    await actualizarEstadoCita(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(pool.query).not.toHaveBeenCalled();
  });

  // PU-05: Registro exitoso
  it("Debe registrar una cita correctamente", async () => {
    const citaNueva = {
      id_cita: 10,
      id_paciente: 1,
      id_odontologo: 1,
      estado: "Pendiente",
    };

    pool.query
      .mockResolvedValueOnce({ rowCount: 1, rows: [{}] })
      .mockResolvedValueOnce({ rowCount: 1, rows: [{}] })
      .mockResolvedValueOnce({ rowCount: 0, rows: [] })
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [citaNueva],
      });

    const req = {
      body: {
        id_paciente: 1,
        id_odontologo: 1,
        fecha: "2026-12-15",
        hora: "10:00",
        motivo: " Limpieza dental ",
      },
    };

    const res = crearResponse();

    await registrarCita(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      mensaje: "Cita registrada correctamente",
      cita: citaNueva,
    });
  });

  // PU-06: Odontólogo inexistente o inactivo
  it("Debe rechazar una cita si el odontólogo no está activo", async () => {
    pool.query
      .mockResolvedValueOnce({ rowCount: 1, rows: [{}] })
      .mockResolvedValueOnce({ rowCount: 0, rows: [] });

    const req = {
      body: {
        id_paciente: 1,
        id_odontologo: 99,
        fecha: "2026-12-15",
        hora: "10:00",
        motivo: "Consulta",
      },
    };

    const res = crearResponse();

    await registrarCita(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  // PU-07: Actualización de estado exitosa
  it("Debe actualizar el estado de una cita correctamente", async () => {
    const cita = {
      id_cita: 1,
      estado: "Confirmada",
    };

    pool.query.mockResolvedValueOnce({
      rowCount: 1,
      rows: [cita],
    });

    const req = {
      params: { id: 1 },
      body: { estado: "Confirmada" },
    };

    const res = crearResponse();

    await actualizarEstadoCita(req, res);

    expect(pool.query).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({
      mensaje: "Estado de cita actualizado correctamente",
      cita,
    });
  });

  // PU-08: Cita inexistente al cambiar estado
  it("Debe rechazar la actualización de una cita inexistente", async () => {
    pool.query.mockResolvedValueOnce({
      rowCount: 0,
      rows: [],
    });

    const req = {
      params: { id: 999 },
      body: { estado: "Cancelada" },
    };

    const res = crearResponse();

    await actualizarEstadoCita(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  // PU-09: Edición exitosa
  it("Debe editar una cita correctamente", async () => {
    const citaActualizada = {
      id_cita: 1,
      id_paciente: 1,
      id_odontologo: 1,
      fecha: "2026-12-20",
      hora: "11:00",
      motivo: "Control dental",
      estado: "Pendiente",
    };

    pool.query
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [{ id_cita: 1, estado: "Pendiente" }],
      })
      .mockResolvedValueOnce({ rowCount: 1, rows: [{}] })
      .mockResolvedValueOnce({ rowCount: 1, rows: [{}] })
      .mockResolvedValueOnce({ rowCount: 0, rows: [] })
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [citaActualizada],
      });

    const req = {
      params: { id: 1 },
      body: {
        id_paciente: 1,
        id_odontologo: 1,
        fecha: "2026-12-20",
        hora: "11:00",
        motivo: " Control dental ",
      },
    };

    const res = crearResponse();

    await editarCita(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      mensaje: "Cita actualizada correctamente",
      cita: citaActualizada,
    });
  });

  // PU-10: No editar citas canceladas
  it("Debe impedir editar una cita cancelada", async () => {
    pool.query.mockResolvedValueOnce({
      rowCount: 1,
      rows: [{ id_cita: 1, estado: "Cancelada" }],
    });

    const req = {
      params: { id: 1 },
      body: {
        id_paciente: 1,
        id_odontologo: 1,
        fecha: "2026-12-20",
        hora: "11:00",
        motivo: "Control dental",
      },
    };

    const res = crearResponse();

    await editarCita(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(pool.query).toHaveBeenCalledTimes(1);
  });

  // PU-11: Evitar horarios duplicados al editar
  it("Debe rechazar la edición si el horario ya está ocupado", async () => {
    pool.query
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [{ id_cita: 1, estado: "Pendiente" }],
      })
      .mockResolvedValueOnce({ rowCount: 1, rows: [{}] })
      .mockResolvedValueOnce({ rowCount: 1, rows: [{}] })
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [{ id_cita: 2 }],
      });

    const req = {
      params: { id: 1 },
      body: {
        id_paciente: 1,
        id_odontologo: 1,
        fecha: "2026-12-20",
        hora: "11:00",
        motivo: "Control dental",
      },
    };

    const res = crearResponse();

    await editarCita(req, res);

    expect(res.status).toHaveBeenCalledWith(409);
  });

  // PU-12: Obtener citas correctamente
  it("Debe devolver el listado de citas", async () => {
    const citas = [
      { id_cita: 1, estado: "Pendiente" },
      { id_cita: 2, estado: "Confirmada" },
    ];

    pool.query.mockResolvedValueOnce({
      rows: citas,
    });

    const req = {};
    const res = crearResponse();

    await obtenerCitas(req, res);

    expect(res.json).toHaveBeenCalledWith({
      mensaje: "Citas obtenidas correctamente",
      total: 2,
      citas,
    });
  });

});
