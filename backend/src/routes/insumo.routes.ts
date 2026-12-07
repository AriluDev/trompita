import { Router } from "express";

import { crearInsumoController, actualizarInsumoController, eliminarInsumoController, obtenerInsumosController, obtenerInsumoController } from "../controllers";

const router = Router();

router.get("/", obtenerInsumosController);
router.get("/:nombre", obtenerInsumoController);
router.post("/", crearInsumoController);
router.patch("/:id", actualizarInsumoController);
router.delete("/:nombre", eliminarInsumoController);

export default router;
