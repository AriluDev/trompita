import { Router } from "express";

import { crearRecetaController, actualizarRecetaController, eliminarRecetaController, obtenerRecetasController, buscarRecetaController } from "../controllers";

const router = Router();

router.post("/", crearRecetaController);
router.patch("/:id", actualizarRecetaController);
router.delete("/:id", eliminarRecetaController);
router.get("/", obtenerRecetasController);
router.get("/:id", buscarRecetaController);

export default router;
