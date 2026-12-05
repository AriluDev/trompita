import { Router } from "express";

import { obtenerUnidadesMedida, obtenerUnidadMedida, crearUnidadMedidaController } from "../controllers"

const router = Router();

// Unidad de Medida
router.get("/", obtenerUnidadesMedida);
router.get("/:nombre", obtenerUnidadMedida);
router.post("/", crearUnidadMedidaController);

export default router;
