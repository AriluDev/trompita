import { Router } from "express";

import { listarPedidosController, buscarPedidoIdController } from "../controllers";

const router = Router();

router.get("/", listarPedidosController);
router.get("/:id", buscarPedidoIdController);

export default router;
