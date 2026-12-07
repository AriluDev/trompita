import { Router } from "express";

import { obtenerRecetasConInsumosController } from "../controllers";

const router = Router();

router.get("/", obtenerRecetasConInsumosController);

export default router;
