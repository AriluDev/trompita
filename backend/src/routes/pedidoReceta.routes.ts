import { Router } from "express";

import { obtenerPedidosConRecetasController } from "../controllers";

const router = Router();

router.get("/", obtenerPedidosConRecetasController);

export default router;
