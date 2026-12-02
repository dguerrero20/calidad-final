
import { Router } from "express";

import {
  obtenerCitas,
  registrarCita,
  actualizarEstadoCita,
  editarCita,
} from "../controllers/citas.controller.js";

const router = Router();

router.get("/", obtenerCitas);

router.post("/", registrarCita);

router.patch("/:id/estado", actualizarEstadoCita);
router.put("/:id", editarCita);

export default router;
