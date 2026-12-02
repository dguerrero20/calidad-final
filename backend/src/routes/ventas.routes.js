import express from "express";

import {
  obtenerVentas,
  generarVentas,
  confirmarPago,
} from "../controllers/ventas.controller.js";

const router = express.Router();

router.get("/", obtenerVentas);
router.post("/generar", generarVentas);
router.put("/:id/pagar", confirmarPago);

export default router;