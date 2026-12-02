
import { Router } from "express";

import {
  obtenerOdontologos,
  registrarOdontologo,
} from "../controllers/odontologos.controller.js";

const router = Router();

// Consultar odontólogos
router.get("/", obtenerOdontologos);

// Registrar odontólogo
router.post("/", registrarOdontologo);

export default router;
