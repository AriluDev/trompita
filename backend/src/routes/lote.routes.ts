import { Router } from "express";

import { listarLotesController, crearLoteController, buscarLoteController, actualizarLoteController, eliminarLoteController } from "../controllers";

const router = Router();

router.get("/", listarLotesController);
router.get("/:codigo", buscarLoteController);
router.post("/", crearLoteController);
router.delete("/:id", eliminarLoteController);
router.patch("/:id", actualizarLoteController);

export default router;
