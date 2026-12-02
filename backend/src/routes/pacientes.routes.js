
import { Router } from "express";

import {
  obtenerPacientes,
  obtenerPacientePorId,
  registrarPaciente,
  actualizarPaciente,
} from "../controllers/pacientes.controller.js";

const router = Router();

// Consultar todos los pacientes
router.get("/", obtenerPacientes);

// Consultar información de un paciente
router.get("/:id", obtenerPacientePorId);

// Registrar paciente
router.post("/", registrarPaciente);

// Editar información de un paciente
router.put("/:id", actualizarPaciente);

export default router;
