import { Router } from "express";

import { obtenerUnidadesMedida, obtenerUnidadMedida, crearUnidadMedidaController, eliminarUnidadMedidaController } from "../controllers";

const router = Router();

// Unidad de Medida
router.get("/", obtenerUnidadesMedida);
router.get("/:nombre", obtenerUnidadMedida);
router.post("/", crearUnidadMedidaController);
router.delete("/:nombre", eliminarUnidadMedidaController);

export default router;
