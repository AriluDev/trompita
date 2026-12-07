import { Router } from "express";

import { obtenerInsumosController, obtenerInsumoController } from "../controllers";

const router = Router();

router.get("/", obtenerInsumosController);
router.get("/:nombre", obtenerInsumoController);

export default router;
