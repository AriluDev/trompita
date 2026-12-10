import { Router } from "express";

import { crearPedidoController, actualizarPedidoController, eliminarPedidoController, listarPedidosController, buscarPedidoIdController } from "../controllers";

const router = Router();

router.post("/", crearPedidoController);
router.patch("/:id", actualizarPedidoController);
router.delete("/:id", eliminarPedidoController);
router.get("/", listarPedidosController);
router.get("/:id", buscarPedidoIdController);

export default router;
