import { Router } from "express";

import { listarLotesController } from "../controllers";

const router = Router();

router.get("/", listarLotesController);

export default router;
