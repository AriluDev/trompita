import { Router } from "express";

import { listarMovimientosController, listarMovimientosLoteController } from "../controllers";

const router = Router();

router.get("/:idLote", listarMovimientosLoteController); 
router.get("/", listarMovimientosController);

export default router;
