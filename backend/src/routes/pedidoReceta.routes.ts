import { Router } from "express";

import { crearPedidoConRecetasController, listarRecetasPedidoController, actualizarRecetasPedidoController } from "../controllers";

const router = Router();

router.post("/", crearPedidoConRecetasController);
router.get("/:id/recetas", listarRecetasPedidoController);
router.patch("/:id/recetas", actualizarRecetasPedidoController);

export default router;
