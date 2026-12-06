import { Router } from "express";

import { listarLotesController, crearLoteController } from "../controllers";

const router = Router();

router.get("/", listarLotesController);
router.post("/", crearLoteController);

export default router;
