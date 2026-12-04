import { Router } from "express";

import { obtenerUnidadesMedida, obtenerUnidadMedidaId } from "../controllers"

const router = Router();

// Unidad de Medida
router.get("/", obtenerUnidadesMedida);
router.get("/:id", obtenerUnidadMedidaId);

export default router;
