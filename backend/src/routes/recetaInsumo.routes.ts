import { Router } from "express";

import { crearRecetaConInsumosController, actualizarRecetaConInsumosController, eliminarRecetaConInsumosController, obtenerRecetasConInsumosController, buscarRecetaConInsumosController } from "../controllers";

const router = Router();

router.post("/", crearRecetaConInsumosController);
router.patch("/:id", actualizarRecetaConInsumosController);
router.delete("/:id", eliminarRecetaConInsumosController);
router.get("/", obtenerRecetasConInsumosController);
router.get("/:id", buscarRecetaConInsumosController);

export default router;
