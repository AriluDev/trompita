import { Router } from "express";

import { listarMovimientosController } from "../controllers";

const router = Router();

router.get("/", listarMovimientosController);

export default router;
