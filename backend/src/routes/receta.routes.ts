import { Router } from "express";

import { obtenerRecetasController } from "../controllers";

const router = Router();

router.get("/", obtenerRecetasController);

export default router;
